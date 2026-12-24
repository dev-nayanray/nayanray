import express from "express";
import Project from "../models/Project.js";
import { byIdOrSlug } from "../lib/lookup.js";

const router = express.Router();

// GET /api/projects - Get all projects
router.get("/", async (req, res) => {
  try {
    // Hidden projects stay in the admin panel only.
    const projects = await Project.findAll({
      where: { published: true },
      order: [
        ["sortOrder", "ASC"],
        ["id", "ASC"],
      ],
    });
    res.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

// GET /api/projects/:id - Get single project by numeric id or slug
router.get("/:id", async (req, res) => {
  try {
    const project = await Project.findOne({
      where: { published: true, ...byIdOrSlug(req.params.id) },
    });
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }
    res.json(project);
  } catch (error) {
    console.error("Error fetching project:", error);
    res.status(500).json({ error: "Failed to fetch project" });
  }
});

export default router;
