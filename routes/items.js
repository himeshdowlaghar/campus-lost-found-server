const router = require('express').Router()
const Item = require('../models/Item')
const auth = require('../middleware/auth')
const cloudinary = require('cloudinary').v2
const multer = require('multer')

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

const upload = multer({ storage: multer.memoryStorage() })

router.get('/', async (req, res) => {
  try {
    const { type, search } = req.query
    let query = { isResolved: false }
    if (type) query.type = type
    if (search) query.title = { $regex: search, $options: 'i' }

    const items = await Item.find(query)
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 })
    res.json(items)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    let imageUrl = null
    if (req.file) {
      const b64 = Buffer.from(req.file.buffer).toString('base64')
      const dataURI = `data:${req.file.mimetype};base64,${b64}`
      const result = await cloudinary.uploader.upload(dataURI)
      imageUrl = result.secure_url
    }
    const item = await Item.create({
      ...req.body,
      imageUrl,
      postedBy: req.user.id
    })
    res.status(201).json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.patch('/:id/resolve', auth, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
    if (item.postedBy.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not your item' })
    item.isResolved = true
    await item.save()
    res.json(item)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router