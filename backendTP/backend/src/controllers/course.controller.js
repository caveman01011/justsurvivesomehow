import Course from "../models/Course.js";

// Lister MES cours
export async function getCourses(req, res, next) {
  try {
    const courses = await Course.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

// Ajouter
export async function createCourse(req, res, next) {
  try {
    const { titre, description } = req.body;
    if (!titre) return res.status(400).json({ message: "Le titre est obligatoire." });

    const course = await Course.create({ titre, description, owner: req.user.id });
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
}

// Modifier
export async function updateCourse(req, res, next) {
  try {
    const { titre, description } = req.body;
    if (!titre) return res.status(400).json({ message: "Le titre est obligatoire." });

    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { titre, description },
      { new: true, runValidators: true }
    );
    if (!course) return res.status(404).json({ message: "Cours introuvable." });

    res.json({ course });
  } catch (err) {
    next(err);
  }
}

// Supprimer
export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!course) return res.status(404).json({ message: "Cours introuvable." });

    res.json({ message: "Cours supprimé." });
  } catch (err) {
    next(err);
  }
}