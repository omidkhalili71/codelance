This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Contact form

The form in the Contact section posts to a Server Action that sends the brief through Resend. Put these in `.env.local`:

| Variable            | Purpose                                                              |
| ------------------- | -------------------------------------------------------------------- |
| `RESEND_API_KEY`    | Required. Without it the form reports that delivery is not configured. |
| `CONTACT_TO_EMAIL`  | Required. The address the brief is sent to.                            |
| `CONTACT_FROM_EMAIL`| Optional. Defaults to `onboarding@resend.dev`, which only delivers to the address verified on the Resend account — swap it for a verified domain when there is one. |
| `RESEND_API_URL`    | Optional. Overrides the API endpoint; the e2e suite points it at a local mock so no test ever sends real mail. |
| `CONTACT_RATE_LIMIT`| Optional. Messages accepted per address per 15 minutes; defaults to 3. |
