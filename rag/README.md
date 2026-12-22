# Document chatbot (RAG)

Node.js 20.19+ venum (22 LTS nalladhu).

## Keys
- Gemini: https://aistudio.google.com/apikey
- Pinecone: https://app.pinecone.io (API Keys). Index code-e create pannum.

## Run (2 terminals)
    cd backend && npm install && cp .env.example .env   # keys podunga
    npm run dev

    cd frontend && npm install && cp .env.example .env
    npm run dev                                         # http://localhost:5173

Windows CMD-la `cp` badhila `copy`.

## Deploy
1. GitHub-ku push pannunga (.env push aagadhu).
2. Render > Web Service: Root `backend`, Build `npm install`, Start `npm start`. Environment-la .env values podunga (PORT vendaam).
3. Vercel: Root `frontend`, Framework Vite, `VITE_API_URL` = Render URL.
4. Render-la `FRONTEND_URL` = Vercel URL, redeploy.

## Error fixes
| Error | Fix |
|---|---|
| .env file-la ... illa | backend/.env-la keys podunga |
| Gemini 400 / 403 | API key thappu; pudhu key edunga |
| Gemini 404 | Model peyar maariduchu; CHAT_MODEL update pannunga |
| Gemini 429 | Free limit; konjam wait, chinna file try pannunga |
| Pinecone 401 | PINECONE_API_KEY check |
| Index dimension error | PINECONE_INDEX-ku pudhu peyar |
| Backend connect aagala / CORS | FRONTEND_URL = frontend URL; VITE_API_URL = backend URL |
| EADDRINUSE | PORT maathunga, VITE_API_URL-um maathunga |
| Render first request slow | Free plan sleep; 1 nimisham wait |

EMBEDDING_MODEL maathina, pazhaya documents-a delete panni marupadi upload pannunga.

Note: login illa. Public URL-a share panna unga API quota use aagum.
