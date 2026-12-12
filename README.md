# SEKA LIVE — նոր նախագիծ

Կարմիր-սև դիզայնով ուղիղ եթերի կայք՝ Netlify Functions + LiveKit։

## Ինչ կա նախագծում
- Առանձին ադմին մուտք՝ սերվերային ստուգմամբ և HttpOnly session cookie-ով։
- Ադմինը կարող է միացնել/անջատել հեռախոսի տեսախցիկի և խոսափողի ուղիղ եթերը։
- Այցելուները կարող են միանալ որպես դիտող և տեսնել եթերը։
- Ընդհանուր չատ՝ LiveKit տվյալների ալիքով։
- Հարմարեցված է հեռախոսների և համակարգիչների համար։

## Տեղադրում Netlify-ում

1. Նոր GitHub repository ստեղծիր և ներբեռնիր այս նախագծի բոլոր ֆայլերը։
2. Netlify-ում ընտրիր **Add new site → Import an existing project** և միացրու նոր repository-ն։
3. Netlify → **Site configuration → Environment variables** բաժնում ավելացրու՝
   - `ADMIN_USERNAME` — ադմինի մուտքանունը
   - `ADMIN_PASSWORD` — ադմինի նոր, ուժեղ գաղտնաբառը
   - `SESSION_SECRET` — պատահական երկար գաղտնի բանալի (առնվազն 32 նիշ)
   - `LIVEKIT_URL` — LiveKit նախագծի WebSocket URL-ը (`wss://...`)
   - `LIVEKIT_API_KEY` — LiveKit API key-ը
   - `LIVEKIT_API_SECRET` — LiveKit API secret-ը
4. Պահպանիր փոփոխությունները և արա նոր deploy։
5. Կայքը բացիր HTTPS հղումով։ Ադմինը պետք է թույլատրի camera/microphone permission-ը։

## Տեղային փորձարկում
Node.js տեղադրելուց հետո՝
```bash
npm install
npx netlify dev
```

## Կարևոր
- Մի տեղադրիր գաղտնաբառերը GitHub-ում և մի ուղարկիր դրանք հանրային կոդի մեջ։
- Փոխիր նախկինում չաթում գրված գաղտնաբառը՝ մինչև իրական կայքում օգտագործելը։
- LiveKit API key/secret-ը պետք է վերցնել LiveKit նախագծի կարգավորումներից։
- Netlify environment variables-ը փոխելուց հետո անհրաժեշտ է նոր deploy։
- LiveKit-ի անվճար/վճարովի սահմանաչափերը կախված են քո LiveKit պլանից։
