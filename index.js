const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected successfully"))
.catch(err => console.error("MongoDB connection error:", err));


const noteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: String,
}); 

const Note = mongoose.model("Note", noteSchema);


app.post('/notes', (req, res) => {
  const { title, content, tags } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Title is required." });
  }

  const note = new Note({ title, content, tags });
  note.save()
    .then(savedNote => {
      res.status(201).json({ message: "Note added successfully", note: savedNote });
    })
    .catch(err => {
      res.status(500).json({ message: "Error adding note", error: err.message });
    });
});


app.get('/notes', (req, res) => {
  const { tag } = req.query;
  const filter = tag ? { tags: tag } : {};

  Note.find(filter)
    .then(notes => {
      res.json(notes);
    })
    .catch(err => {
      res.status(500).json({ message: "Error fetching notes", error: err.message });
    });
});

app.get('/notes/:id', (req, res) => {
  Note.findById(req.params.id)
    .then(note => {
      if (!note) return res.status(404).json({ message: "Note not found" });
      res.json(note);
    })
    .catch(err => {
      res.status(500).json({ message: "Error fetching note", error: err.message });
    });
});


app.put('/notes/:id', (req, res) => {
  Note.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    .then(updatedNote => {
      if (!updatedNote) return res.status(404).json({ message: "Note not found" });
      res.json({ message: "Note updated successfully", note: updatedNote });
    })
    .catch(err => {
      res.status(400).json({ message: "Error updating note", error: err.message });
    });
});


app.delete('/notes/:id', (req, res) => {
  Note.findByIdAndDelete(req.params.id)
    .then(deletedNote => {
      if (!deletedNote) return res.status(404).json({ message: "Note not found" });
      res.json({ message: "Note deleted successfully" });
    })
    .catch(err => {
      res.status(500).json({ message: "Error deleting note", error: err.message });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
