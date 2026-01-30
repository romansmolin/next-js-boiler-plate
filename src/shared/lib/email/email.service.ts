import 'server-only'
import nodemailer, { type Transporter } from 'nodemailer'
import { AppError } from '@/shared/errors/app-error'

type EmailPayload = {
    to: string
    subject: string
    text: string
}

let transporter: Transporter | null = null

const getTransporter = (): Transporter => {
    if (transporter) return transporter

    const host = process.env.SMTP_HOST
    const port = Number(process.env.SMTP_PORT ?? 0)
    const secure = process.env.SMTP_SECURE === 'true'
    const user = process.env.SMTP_USER
    const pass = process.env.SMTP_PASS

    if (!host || !port || !user || !pass) {
        throw AppError.internalError('SMTP is not configured')
    }

    transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
            user,
            pass,
        },
    })

    return transporter
}

const getFromAddress = (): string => {
    const from = process.env.SMTP_FROM
    if (!from) {
        throw AppError.internalError('SMTP_FROM is not configured')
    }
    return from
}

export const sendEmail = async ({ to, subject, text }: EmailPayload): Promise<void> => {
    const transport = getTransporter()
    const from = getFromAddress()

    await transport.sendMail({
        from,
        to,
        subject,
        text,
    })
}

export const sendWelcomeEmail = async (to: string): Promise<void> => {
    await sendEmail({
        to,
        subject: 'Welcome to UseSketch',
        text: 'Thanks for signing up to UseSketch. Your account is ready.',
    })
}

export const sendCreditsPurchaseEmail = async (to: string, credits: number): Promise<void> => {
    await sendEmail({
        to,
        subject: 'Credits purchase confirmed',
        text: `Your purchase was successful. ${credits} credits have been added to your balance.`,
    })
}
