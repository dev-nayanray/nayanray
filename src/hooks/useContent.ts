import { useEffect, useState } from "react";
import api from "../services/api";
import { PROJECTS, loadPosts, mergeRows, type PostItem, type ProjectItem } from "../data/content";

// One request per visit, shared by every component that shows the same list.
let projectsRequest: Promise<ProjectItem[]> | null = null;
let postsRequest: Promise<PostItem[]> | null = null;

const newestFirst = (posts: PostItem[]) =>
  [...posts].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));

const fetchProjects = () =>
  (projectsRequest ??= api
    .get<ProjectItem[]>("/projects")
    .then((r) => mergeRows(PROJECTS, r.data))
    .catch(() => PROJECTS));

const fetchPosts = (builtIn: PostItem[]) =>
  (postsRequest ??= api
    .get<PostItem[]>("/blog")
    .then((r) => newestFirst(mergeRows(builtIn, r.data)))
    .catch(() => builtIn));

/** `settled` is true once the API has answered or failed. */
export function useProjects() {
  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let active = true;
    fetchProjects().then((rows) => {
      if (!active) return;
      setProjects(rows);
      setSettled(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return { projects, settled };
}

export function usePosts() {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const builtIn = await loadPosts().catch(() => [] as PostItem[]);
      if (active) setPosts((current) => (current.length ? current : builtIn));
      const rows = await fetchPosts(builtIn);
      if (!active) return;
      setPosts(rows);
      setSettled(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  return { posts, settled };
}
