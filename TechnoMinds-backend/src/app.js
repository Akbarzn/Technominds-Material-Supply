
const express = require('express')
const app = express()
const dotenv = require('dotenv')
dotenv.config()
const PORT = process.env.PORT || 3000
const cors = require('cors')


app.use(express.json());
app.use(cors())
app.get('/', (req, res) => {
    res.send('helo world')
})

const authController = require('./auth/auth.controller')
const materialController = require('./material/material.controller')
const spkController = require('./spk/spk.controller')
const userController = require('./user/user.controller')
const authorizeJWT = require('./middleware/authorizeJWT')

app.use('/api/auth', authController)
app.use('/api/materials', materialController)
app.use('/api/spk', spkController)
app.use('/api/user', authorizeJWT, userController)

module.exports = app

// Hanya listen saat dijalankan langsung (npm start).
// Kalau di-import (mis. Vercel serverless via api/index.js), jangan listen.
if (require.main === module) {
    app.listen(PORT, () => {
        console.log('server berjalan port : ' + PORT)
    })
}