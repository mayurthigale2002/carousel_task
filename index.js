
const express = require('express')
const multer = require('multer')
const connection = require('./config/db')
const sliderSchema = require('./model/sliderSchema')
const path = require('path')
const fs = require('fs')
const app = express()

app.use(express.urlencoded({ extended: true }))
app.use(express.static('public/'))

const storage = multer.diskStorage({
    destination: 'public/uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + "_" + file.originalname)
    }
})

const upload = multer({ storage: storage })

app.get('/', (req, res) => {
    res.render('form.ejs')
})

app.get('/frontend', async (req, res) => {
    try {
        const result = await sliderSchema.find();
        const obj = { data: result }
        res.render('frontend.ejs', obj)
    } catch (error) {
        console.log(error);
    }
})

app.post('/add-carousel', upload.single("image"), async (req, res) => {
    try {
        const { title, caption } = req.body
        const image = req.file.filename
        const result = new sliderSchema({ title, caption, image })
        result.save()
        res.redirect('/dashboard')
        console.log("Successfully Added");
    } catch (error) {
        console.log(error);
    }
})

app.get('/dashboard', async (req, res) => {
    try {
        const result = await sliderSchema.find()
        const obj = { data: result }
        res.render('dashboard.ejs', obj)
    } catch (error) {
        console.log(error);
    }
})

app.get('/delete/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const user = await sliderSchema.findById(id);

        if (user.image) {
            const imagePath = path.join(__dirname, "public/uploads", user.image);
            try {
                await fs.promises.unlink(imagePath);
            } catch (err) {
                console.log("Image not found or already deleted");
            }
        }
        await sliderSchema.findByIdAndDelete(id);
        res.redirect('/dashboard')
        console.log("Successfully Deleted");
    } catch (error) {
        console.log(error);
    }
})


app.get('/edit/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const result = await sliderSchema.findById(id);
        const obj = { data: result }
        res.render('editForm.ejs', obj)
    } catch (error) {
        console.log(error);
    }
})


app.post('/update-carousel/:id', upload.single("image"), async (req, res) => {
    try {
        const id = req.params.id;

        const user = await sliderSchema.findById(id);

        if (user.image) {
            const imagePath = path.join(__dirname, "public/uploads", user.image);
            try {
                await fs.promises.unlink(imagePath);
            } catch (err) {
                console.log("Image not found or already deleted");
            }
        }

        const { title, caption } = req.body;
        const image = req.file.filename;

        await sliderSchema.findByIdAndUpdate(id, { image, title, caption });
        res.redirect('/dashboard')
        console.log("Successfully Deleted");
    } catch (error) {
        console.log(error);
    }
})


const PORT = 3001
const HOST = '127.0.0.1'
app.listen(PORT, HOST, () => {
    console.log(`http://${HOST}:${PORT}`)
})
