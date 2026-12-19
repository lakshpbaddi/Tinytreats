# TinyTreats

A responsive React gallery and customer-contact site built with Vite, Tailwind CSS utilities, Express, and MongoDB via Mongoose. The gallery uses the supplied product photos in `public/images`; visitors can open each photo at a larger size and email an enquiry about a design.

## Run locally

Install Node.js 20.19 or later and MongoDB Community Server (or create a MongoDB Atlas cluster). Copy `.env.example` to `.env` and set `MONGO_URI` to your MongoDB connection string. For a local MongoDB server, the example URI is ready to use. Then run:

```sh
npm install
npm run dev
```

The MongoDB dependencies can also be installed directly with `npm install mongoose dotenv`. On Windows PowerShell, if script execution blocks `npm`, use `npm.cmd` instead. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the Express API on port 3001. The API waits for a successful MongoDB connection before it starts accepting requests. Production builds use `npm run build`; set `NODE_ENV=production` and run `npm start` to serve the build and API from port 3001.

Mongoose models in `server/models` store users, sessions, favorites, and custom designs in MongoDB. Account registration requires a unique email, a phone number, and a password of at least 8 characters containing uppercase, lowercase, and numeric characters. Create an account on the registration page to try the protected profile and persistent favorites. Existing records in `server/data/tiny-treats.sqlite` are not automatically imported; keep that file as a backup until you decide whether to migrate its contents.

## MongoDB model and CRUD

The API uses the `CustomDesign` Mongoose model for saved gift designs. Its authenticated endpoints demonstrate the standard CRUD operations:

| Operation | Endpoint |
| --- | --- |
| Create | `POST /api/designs` |
| Read all designs for your account | `GET /api/designs` |
| Update a saved design | `PUT /api/designs/:id` |
| Delete a saved design | `DELETE /api/designs/:id` |

Example direct Mongoose operations:

```js
import CustomDesign from './models/CustomDesign.js';

const design = await CustomDesign.create({
  userId,
  title: 'Custom Pastel Pink Rose Hand-tied Luxury Box',
  selections: {
    giftType: 'luxury-box',
    flowers: ['roses'],
    style: 'hand-tied',
    primaryColor: 'pastel-pink',
    secondaryColor: 'pure-white',
    wrapping: 'satin-silk',
    extras: ['chocolates'],
  },
  note: 'Please include a birthday message.',
  estimate: 56,
});

const designs = await CustomDesign.find({ userId }).sort({ createdAt: -1 });
const updated = await CustomDesign.findOneAndUpdate(
  { _id: design._id, userId },
  { note: 'Please add a handwritten birthday message.' },
  { new: true, runValidators: true },
);
await CustomDesign.deleteOne({ _id: design._id, userId });
```

## Data and security notes

- Passwords are hashed with bcrypt; plaintext passwords are only sent over the local API during login/registration and are never stored in browser storage or returned by the API.
- Authentication uses random, server-validated session tokens. Only a SHA-256 hash of each token is stored in MongoDB; the raw token is held in an `HttpOnly`, `SameSite=Strict` cookie, marked `Secure` in production.
- State-changing API routes require an allowed `Origin`, use JSON size limits, and account endpoints are rate-limited. Helmet supplies standard security headers.
- Logged-in favorites and account data are stored server-side.
- This is a local starter, not a claim of a fully managed production deployment. Before public launch, serve exclusively over HTTPS, set `NODE_ENV=production`, restrict the service behind a trusted reverse proxy, and set `TRUST_PROXY_HOPS` to the exact number of trusted proxy hops (only when the proxy strips client-supplied forwarding headers). Also secure and back up the MongoDB deployment, and configure operational monitoring and account-recovery email.

## Pages

Home, Gallery, Custom Design, Account, Our Story, Log in, and Create Account. The gallery includes all 17 supplied product image mappings, image previews open in a full-size viewer, and category filters group the designs. The custom builder lets visitors configure gift type, flowers, arrangement, colours, wrapping, extras, and a personal note; it shows an itemized estimate and prepares an email enquiry to the owner. Signed-in visitors can save designs to their account profile, where they can review or remove them. The estimate is not checkout or a confirmed quote. Visitors can contact TinyTreats by email from the header, footer, image viewer, or builder.
