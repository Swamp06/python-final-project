## Запуск
Нужны Python 3.10+ и Node.js 18+.

Backend:

    cd backend
    pip install -r requirements.txt
    uvicorn main:app --reload

Frontend (во втором терминале):

    cd frontend
    npm install
    npm run dev

Сайт: http://localhost:5173. GraphiQL (схема и проверка запросов): http://localhost:8000/graphql.

