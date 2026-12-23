import express from "express";
import BlogPost from "../models/BlogPost.js";
import { byIdOrSlug } from "../lib/lookup.js";

const router = express.Router();

// Drafts are only visible through /api/admin/blog.
const PUBLISHED = { status: "published" };

// GET /api/blog - Get all published blog posts
router.get("/", async (req, res) => {
  try {
    const posts = await BlogPost.findAll({
      where: PUBLISHED,
      order: [["id", "ASC"]],
    });
    res.json(posts);
  } catch (error) {
    console.error("Error fetching blog posts:", error);
    res.status(500).json({ error: "Failed to fetch blog posts" });
  }
});

// GET /api/blog/:id - Get single published post by numeric id or slug
router.get("/:id", async (req, res) => {
  try {
    const post = await BlogPost.findOne({
      where: { ...PUBLISHED, ...byIdOrSlug(req.params.id) },
    });
    if (!post) {
      return res.status(404).json({ error: "Blog post not found" });
    }
    res.json(post);
  } catch (error) {
    console.error("Error fetching blog post:", error);
    res.status(500).json({ error: "Failed to fetch blog post" });
  }
});

export default router;
