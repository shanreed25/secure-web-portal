import { Router } from 'express';
import Bookmark from '../../models/Bookmark.js';
import { authMiddleware } from '../../utils/auth.js';

const router = Router();

/*
every bookmark route needs a logged in user, so this runs 
the authMiddleware before every route
*/
router.use(authMiddleware);

// GET /api/bookmarks, will return only the logged in user's bookmarks
router.get('/', async (req, res) => {
  /*
    filter { user: req.user._id } returns only the documents 
    where user field matches the logged in user
  */
  const bookmarks = await Bookmark.find({ user: req.user._id });
  res.json(bookmarks);
});


// GET /api/bookmarks/:id
router.get('/:id', async (req, res) => {
  const bookmark = await Bookmark.findById(req.params.id);

  if (!bookmark) {
    res.status(404).json({ message: 'Bookmark not found' });
    return;
  }

  if (bookmark.user.toString() !== req.user._id) {
    res.status(403).json({ message: 'You do not have permission to access this bookmark' });
    return;
  }

  res.json(bookmark);
});


// POST /api/bookmarks
router.post('/', async (req, res) => {
  const { title, url, description } = req.body ?? {};

  const bookmark = await Bookmark.create({
    title,
    url,
    description,
    user: req.user._id,
  });

  res.status(201).json(bookmark);
});


// PUT /api/bookmarks/:id
router.put('/:id', async (req, res) => {
  const bookmark = await Bookmark.findById(req.params.id);

  if (!bookmark) {
    res.status(404).json({ message: 'Bookmark not found' });
    return;
  }

  if (bookmark.user.toString() !== req.user._id) {
    res.status(403).json({ message: 'You do not have permission to access this bookmark' });
    return;
  }

  const { title, url, description } = req.body ?? {};

  if (title !== undefined) bookmark.title = title;
  if (url !== undefined) bookmark.url = url;
  if (description !== undefined) bookmark.description = description;

  await bookmark.save();

  res.json(bookmark);
});


// DELETE /api/bookmarks/:id
router.delete('/:id', async (req, res) => {
  const bookmark = await Bookmark.findById(req.params.id);

  if (!bookmark) {
    res.status(404).json({ message: 'Bookmark not found' });
    return;
  }

  if (bookmark.user.toString() !== req.user._id) {
    res.status(403).json({ message: 'You do not have permission to access this bookmark' });
    return;
  }

  await bookmark.deleteOne();

  res.json({ message: 'Bookmark deleted' });
});



export default router;