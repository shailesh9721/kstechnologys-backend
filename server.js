require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Resend } = require('resend');

const app = express();
const PORT = process.env.PORT || 5000;

// Resend को इनिशियलाइज़ करें (API Key Render के Environment Variables से आएगी)
const resend = new Resend(process.env.RESEND_API_KEY);

app.use(cors());
app.use(express.json());

app.post('/api/contact', async (req, res) => {
  const { Name, Email, Phone, Service, Budget, Message, _honey } = req.body;

  // 1. Spam Protection (Honeypot) - सिर्फ तभी रोकें जब सच में कुछ भरा हो
  if (_honey && _honey.trim() !== "") {
    console.log("Spam detected via Honeypot!");
    return res.status(400).json({ message: 'Spam detected' });
  }

  // 2. Validation
  if (!Name || !Email || !Message) {
    return res.status(400).json({ message: 'Please fill all required fields.' });
  }

  try {
    // 3. Resend के जरिए ईमेल भेजें
    const { data, error } = await resend.emails.send({
      // 'from' में वह ईमेल डालें जो आपने Resend पर वेरिफाई किया है
      // यदि अभी डोमेन वेरिफाई नहीं किया है, तो 'onboarding@resend.dev' इस्तेमाल करें
      from: 'KS Technologies <onboarding@resend.dev>', 
      to: [process.env.EMAIL_USER], // जहाँ ईमेल प्राप्त करना है (आपकी Gmail)
      subject: `New Enquiry from ${Name} - KS Technologies`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${Name}</p>
        <p><strong>Email:</strong> ${Email}</p>
        <p><strong>Phone:</strong> ${Phone}</p>
        <p><strong>Service:</strong> ${Service}</p>
        <p><strong>Budget:</strong> ${Budget}</p>
        <p><strong>Message:</strong></p>
        <p>${Message}</p>
      `,
    });

    // अगर Resend से कोई एरर आता है
    if (error) {
      console.error('Resend Error:', error);
      return res.status(500).json({ success: false, message: 'Failed to send email.' });
    }

    console.log('Email sent successfully:', data.id);
    res.status(200).json({ success: true, message: 'Email sent successfully!' });

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ success: false, message: 'Failed to send email.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});