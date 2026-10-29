# 🚀 MedVault – Deployment Guide (GitHub + Neon + Render + Vercel)

Architecture:

```
Phone / Browser ──► Vercel (frontend)  ──/api/*──►  Render (backend API)  ──►  Neon (PostgreSQL)
```

Frontend `/api/...` requests ko Vercel khud backend pe forward karta hai (`frontend/vercel.json`).
Isse browser ko lagta hai sab ek hi website hai, to login cookie bina CORS problem ke kaam karti hai.

> Free plans pe Render backend 15 min inactivity ke baad so jata hai. Pehli request 30-60 sec le sakti hai.
> Demo se pehle website ek baar khol ke "garam" kar lo.

---

## Step 1: Secrets banao (apne PC pe)

PowerShell mein ye 3 baar chalao, teeno alag-alag output copy karke Notepad mein rakho:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Pehla output = `JWT_ACCESS_SECRET`, doosra = `JWT_REFRESH_SECRET`.

Teesre ke liye (ye 64 characters ka hona chahiye):
```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Ye `ENCRYPTION_KEY` hai.

**Zaruri:** `ENCRYPTION_KEY` seed/data banane ke baad kabhi mat badalna, warna purana encrypted data padha nahi jayega.

## Step 2: Code GitHub pe daalo

`.env` files `.gitignore` mein hain, to secrets upload nahi honge. Us folder mein jahan `docker-compose.yml` hai:

```
git init
git add .
git commit -m "MedVault"
git branch -M main
git remote add origin https://github.com/<tumhara-username>/medvault.git
git push -u origin main
```
(Pehle github.com pe khali repo `medvault` bana lo.)

## Step 3: Database (Neon)

1. neon.tech pe sign up karo, naya project banao.
2. **Connection string** copy karo (`postgresql://...neon.tech/...?sslmode=require`). Ye tumhara `DATABASE_URL` hai.

## Step 4: Backend (Render)

1. render.com pe sign up → **New → Web Service** → apna GitHub repo connect karo.
2. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start:prod`
3. **Environment Variables** add karo:

| Name | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Neon wali string |
| `DATABASE_SSL` | `true` |
| `JWT_ACCESS_SECRET` | Step 1 ka pehla |
| `JWT_REFRESH_SECRET` | Step 1 ka doosra |
| `ENCRYPTION_KEY` | Step 1 ka teesra (64 chars) |
| `TRUST_PROXY` | `2` |
| `FRONTEND_URL` | abhi `https://temp.vercel.app` (Step 6 mein badlenge) |

4. Deploy karo. Jab `Live` dikhe, upar ka URL copy karo (jaise `https://medvault-api.onrender.com`).
   `https://<url>/health` kholo → `{"status":"ok"}` aana chahiye. Start pe tables khud ban jate hain.

## Step 5: Demo data (apne PC pe, ek baar)

Render free plan mein shell nahi milta, isliye seed apne PC se Neon pe chalao. `backend` folder mein:

```
$env:DATABASE_URL="<Neon wali string>"
$env:DATABASE_SSL="true"
npm run seed
```
Ye demo users banata hai (patient/doctor/admin). **Seed purana saara data delete karta hai, isliye sirf ek baar chalao.**
Real use ke liye demo passwords baad mein badal do ya wo users delete kar do.

## Step 6: Frontend (Vercel)

1. Pehle `frontend/vercel.json` kholo aur `YOUR-BACKEND-NAME.onrender.com` ki jagah apna Render URL likho (bina `https://` ke nahi, poora `https://...onrender.com` likhna). Save, commit, push:
   ```
   git add . && git commit -m "set backend url" && git push
   ```
2. vercel.com → **Add New → Project** → GitHub repo import karo.
3. **Root Directory:** `frontend`. Framework Vite apne aap detect hoga. Koi env variable nahi chahiye. **Deploy.**
4. Deploy hone ke baad Vercel ka URL copy karo (jaise `https://medvault.vercel.app`).

## Step 7: Backend ko frontend ka URL batao

Render → apni service → Environment → `FRONTEND_URL` ko Vercel URL se badlo (jaise `https://medvault.vercel.app`, end mein `/` nahi). Save karo, service restart hogi.

Ye URL QR codes ke andar jata hai. **QR dobara download karo**, purane QR purane URL wale hote hain.

## Step 8: Test

1. Vercel URL kholo → `patient@medvault.app` / `Patient123!` se login.
2. My QR Code → download karo → phone camera se scan → emergency page khulna chahiye (kisi bhi network se).

## AI Assistant chalane ke liye (optional)

Render → Environment mein ek option chuno. API key kisi ko share mat karna.

**Gemini (free tier mil sakta hai):** aistudio.google.com se key banao.
```
AI_PROVIDER=openai
OPENAI_API_KEY=<Gemini key>
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
AI_MODEL=<aistudio pe dikhne wala current model naam>
```

**Claude:**
```
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=<key>
```

Model ke naam time ke saath badalte hain, isliye `AI_MODEL` hamesha provider ke docs se current naam le ke bharo.
Patient ke Settings mein "AI consent" on hona chahiye (demo patient ke liye already on hai).

## Common problems

| Problem | Fix |
|---|---|
| Vercel pe login pe "Network Error" / 404 | `vercel.json` mein backend URL galat hai, ya Render service so rahi hai (1 min baad retry) |
| Render logs mein DB connection error | `DATABASE_SSL=true` aur `DATABASE_URL` check karo |
| Backend start pe crash: `ENCRYPTION_KEY must be 64 hex` | Key exactly 64 hex characters (0-9, a-f) honi chahiye |
| "Too many requests" bahut jaldi | `TRUST_PROXY=2` set karo |
| QR scan pe purana/localhost link | Step 7 karo aur QR dobara download karo |
| Login ke 15 min baad bahar nikal deta hai | `TRUST_PROXY=2` aur `vercel.json` rewrite check karo (cookie same-origin honi chahiye) |
