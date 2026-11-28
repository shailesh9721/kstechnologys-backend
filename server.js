require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors()); 
app.use(express.json()); 

// Nodemailer ट्रांसपोर्टर सेटअप
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASS, 
  },
});

app.post('/api/contact', async (req, res) => {
  const { Name, Email, Phone, Service, Budget, Message, _honey } = req.body;

  // 1. Spam Protection (Honeypot)
    // 1. Spam Protection (Honeypot)
  // अगर _honey में कोई टेक्स्ट है (स्पैम बॉट ने भरा है), तभी रोकें
  if (_honey && _honey.length > 0) { 
    console.log("Spam detected via Honeypot!");
    return res.status(400).json({ message: 'Spam detected' });
  }

  // 2. Validation
  if (!Name || !Email || !Message) {
    return res.status(400).json({ message: 'Please fill all required fields.' });
  }

  try {
    const mailOptions = {
      from: `"${Name}" <${Email}>`,
      to: process.env.EMAIL_USER, 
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
    };

    await transporter.sendMail(mailOptions);
    
    res.status(200).json({ success: true, message: 'Email sent successfully!' });
  } catch (error) {
    // यहाँ हम असली एरर को टर्मिनल में प्रिंट कर रहे हैं
    console.error('Nodemailer Error:', error); 
    res.status(500).json({ success: false, message: 'Failed to send email.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});