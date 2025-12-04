// api/send-email.js
// This file is the secure intermediary for your Resend API key.

import { Resend } from 'resend';

// Initialize Resend using the API key stored in the deployment platform's environment variables.
const resend = new Resend(process.env.RESEND_API_KEY); 

// Main handler for the Vercel/Netlify function
export default async (req, res) => {
    // Only allow POST requests from the client
    if (req.method !== 'POST') {
        // Vercel function convention
        return res.status(405).json({ message: 'Method Not Allowed' });
    }

    // Parse the data sent from the HTML form
    const { to, from, subject, text } = req.body;

    // Basic validation
    if (!to || !from || !subject || !text) {
        return res.status(400).json({ message: 'Missing required email fields in the request.' });
    }

    try {
        // Send the email using the securely loaded API key
        const { data, error } = await resend.emails.send({
            from: from,
            to: to,
            subject: subject,
            text: text,
        });

        if (error) {
            console.error('Resend API Error:', error);
            return res.status(500).json({ message: 'Failed to send email via Resend.', error: error.name });
        }

        // Success response
        return res.status(200).json({ message: 'Email successfully queued with Resend.', id: data.id });
    } catch (error) {
        console.error('Internal Server Error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
};
