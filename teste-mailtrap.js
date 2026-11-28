require('dotenv').config();
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});
async function enviarEmail() {
    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: process.env.EMAIL_TO,
            subject: 'Meu primeiro teste com Mailtrap',
            text: 'Funcionou! Meu projeto Node.js está conectado ao Mailtrap'
        });

        console.log('Email enviado com sucesso!');
        console.log(info.messageId);
    } catch (error) {
        console.log('Erro ao enviar email:');
        console.log(error);
    }
}

enviarEmail();