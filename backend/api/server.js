const express = require('express');
const executeRouter=require('./routes/execute.js')

const app=express();

app.use(express.json());

app.use('/api',executeRouter);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});


