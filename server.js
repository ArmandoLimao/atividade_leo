require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const { validate } = require('deep-email-validator');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contactform.html'));
});

// verificacao do recaptcha
async function verifyRecaptcha(token) {
    const params = new URLSearchParams({
        secret: process.env.RECAPTCHA_SECRET_KEY,
        response: token
    });

    const response = await fetch(
        'https://www.google.com/recaptcha/api/siteverify',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params
        }
    );
    const result = await response.json();
    return result.success;
}

// rota para receber e enviar mensagens
app.post('/send-email', async (req, res) => {
    try {
        const {
            name,
            email,
            subject,
            message,
            'g-recaptcha-response': recaptchaToken
        } = req.body;
        if (!name || !email || !subject || !message || !recaptchaToken) {
            return res.status(400).json({
                status: 'error',
                message: 'Campos obrigatórios faltando!'
            });
        }

        // verifica o repcatcha
        const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);

        if (!isRecaptchaValid) {
            return res.status(400).json({
                status: 'error',
                message: 'Verificação do reCAPTCHA falhou.'
            });
        }
        // valida o gmail
        const validationResult = await validate(email);

        if (!validationResult.valid) {
            return res.status(400).json({
                status: 'error',
                message: 'Email não é válido.',
                reason: validationResult.reason
            });
        }

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: process.env.EMAIL_TO,
            replyTo: email,
            subject: subject,
            text: `From: ${name}\nEmail: ${email}\n\n${message}`
        };

const info = await transporter.sendMail(mailOptions);
console.log('Email enviado:', info.response);
        return res.status(200).json({
            status: 'success',
            message: 'Email enviado com sucesso'
        });
    } catch (error) {
        console.error('Erro:', error);
        return res.status(500).json({
            status: 'error',
            message: 'Falha ao enviar email devido a erro no servidor.'
        });
    }
});
app.listen(PORT, () => {
    console.log(`Servidor funcionando na porta ${PORT}`);
});