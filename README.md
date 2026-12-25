# kubeFit360°

An all-in-one gym management system. It has a public website for the gym and a separate dashboard for the admin, trainers, maintainers and members.

**[Live website](https://kubefit.kenab.com.np)** · **[Try the demo](https://kubefit.kenab.com.np/login)**

> No account needed. Open the login page and pick a demo role to log in with one click. The demo has its own sample data, which resets every night, so feel free to add, edit and delete things.

![Admin dashboard](docs/images/admin.jpg)

## About

I built this as my final year project. Small gyms often manage their members, payments, equipment and workout plans in different places. kubeFit360° brings them together, and shows each person only what they need.

| Role           | What they can do                                                                             |
| -------------- | -------------------------------------------------------------------------------------------- |
| **Admin**      | Approve sign ups, manage members and staff, post notices, see revenue and membership charts  |
| **Trainer**    | Handle workout plan requests, write plans in a rich text editor, save them as templates      |
| **Maintainer** | Manage the equipment, track what is available or under maintenance                           |
| **Member**     | Request and view workout plans, record their weight, see and extend their membership         |

|                                                          |                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| ![Member dashboard](docs/images/member.jpg)              | ![Workout plan requests](docs/images/requests.jpg)           |
| ![Website](docs/images/home.jpg)                         | ![Login page with the demo accounts](docs/images/login.jpg)  |

## How a member joins

1. A visitor fills in the sign up form and picks a plan.
2. The admin approves or rejects the request.
3. Once approved, the member gets an eSewa payment link by email.
4. The backend checks the signature of the payment result before activating the membership.
5. The member gets a one-time login link and sets their password.

## Tech stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, TanStack Query and Table, Zustand, React Hook Form, Zod, Tiptap, Recharts
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Nodemailer, Pug
- **Services:** Vercel, MongoDB Atlas, eSewa, Cloudinary

## How it works

```mermaid
flowchart LR
  Browser -->|website| CDN[Vercel CDN]
  Browser -->|/api/v1| API[Express on a Vercel Function]
  Browser -->|image uploads| Cloudinary
  Browser -->|payments| eSewa
  API --> DB[(MongoDB Atlas)]
  API --> Email
```

Some of the decisions behind it:

- **One domain for the website and the API.** The login cookie can stay `httpOnly` and `SameSite=Lax`, and there is no CORS to set up.
- **Permissions are checked in the backend.** The frontend hides pages by role, but every route also checks the role, and members can only reach their own records.
- **The demo is kept apart from the real data.** Both share one database. Each request remembers who made it, and a Mongoose plugin limits every query to the right side, so a new route cannot forget to do it.
- **A payment only counts once.** A transaction moves to complete in a single database update, so opening the success page again does not extend the membership twice.
- **The browser talks to eSewa, not the server.** eSewa may refuse servers outside Nepal, so the member's browser opens the payment page. The result comes back through the browser too, and the backend only trusts it if the signature is valid.
- **The database connection is reused.** Vercel can use the same instance for many requests, so the connection is kept instead of opening a new one every time.

## Running it locally

You need Node.js 22 and a MongoDB database. A free MongoDB Atlas cluster works.

```bash
git clone https://github.com/kenabA/kubeFit360.git
cd kubeFit360

# Backend
cd backend
npm install
cp config.env.example config.env   # then fill in the values
node dev-data/setup.js             # adds the demo data
npm start

# Frontend, in another terminal
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend sends the API requests to the backend on port 3000.

Emails and payments are optional. Everything else works without them.

## Project structure

```
backend/
  controller/   what each route does
  routes/       the API routes and who can use them
  models/       the Mongoose models
  utils/        emails, tokens, payments, demo separation
  dev-data/     the demo data
frontend/
  api/          runs the backend on Vercel
  src/website/  the public website
  src/system/   the dashboards
```

## What's next

- Automated tests for the login, roles and payments
- Loading each dashboard only when it is needed
- Generating a workout plan draft with AI
