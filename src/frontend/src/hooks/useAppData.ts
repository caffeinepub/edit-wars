import { useCallback, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type SkillRating = "S" | "A" | "B" | "C";
export type ContentType =
  | "Ad"
  | "Reel"
  | "YouTubeVideo"
  | "YouTubeShort"
  | "Post"
  | "Other";
export type ProjectStatus = "Open" | "InProgress" | "Completed" | "Cancelled";

export interface EditorProfile {
  id: string;
  name: string;
  age: number;
  email: string;
  yearsOfExperience: number;
  softwareUsed: string[];
  portfolioLinks: string[];
  rating: SkillRating;
  reviewCount: number;
  totalScore: number;
}

export interface ClientProfile {
  id: string;
  name: string;
  companyName: string;
  email: string;
  contactDetails: string;
}

export interface Project {
  id: string;
  clientId: string;
  title: string;
  contentType: ContentType;
  description: string;
  editingStyleNotes: string;
  deadline: string;
  budgetMin: number;
  budgetMax: number;
  status: ProjectStatus;
  rawFootageLink: string;
  finalVideoLink: string;
  selectedEditorId: string | null;
  createdAt: string;
}

export interface Bid {
  id: string;
  projectId: string;
  editorId: string;
  proposedPrice: number;
  estimatedDelivery: string;
  createdAt: string;
}

export interface Review {
  id: string;
  projectId: string;
  editorId: string;
  clientId: string;
  score: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  editorId: string;
  message: string;
  projectId: string;
  isRead: boolean;
  createdAt: string;
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const KEYS = {
  editors: "editwars_editors",
  clients: "editwars_clients",
  projects: "editwars_projects",
  bids: "editwars_bids",
  reviews: "editwars_reviews",
  notifications: "editwars_notifications",
} as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function save<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function computeRating(totalScore: number, reviewCount: number): SkillRating {
  if (reviewCount === 0) return "C";
  const avg = totalScore / reviewCount;
  if (avg >= 4.5) return "S";
  if (avg >= 3.5) return "A";
  if (avg >= 2.5) return "B";
  return "C";
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAppData() {
  // Force re-render when data changes
  const [, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  // ── Editors ──────────────────────────────────────────────────────────────

  const getEditors = useCallback((): EditorProfile[] => load(KEYS.editors), []);

  const getEditor = useCallback(
    (id: string): EditorProfile | undefined =>
      load<EditorProfile>(KEYS.editors).find((e) => e.id === id),
    [],
  );

  const saveEditor = useCallback(
    (editor: EditorProfile): void => {
      const editors = load<EditorProfile>(KEYS.editors);
      const idx = editors.findIndex((e) => e.id === editor.id);
      if (idx >= 0) {
        editors[idx] = editor;
      } else {
        editors.push(editor);
      }
      save(KEYS.editors, editors);
      refresh();
    },
    [refresh],
  );

  const registerEditor = useCallback(
    (
      id: string,
      data: Omit<EditorProfile, "id" | "rating" | "reviewCount" | "totalScore">,
    ): EditorProfile => {
      const editor: EditorProfile = {
        ...data,
        id,
        rating: "C",
        reviewCount: 0,
        totalScore: 0,
      };
      saveEditor(editor);
      return editor;
    },
    [saveEditor],
  );

  // ── Clients ───────────────────────────────────────────────────────────────

  const getClients = useCallback((): ClientProfile[] => load(KEYS.clients), []);

  const getClient = useCallback(
    (id: string): ClientProfile | undefined =>
      load<ClientProfile>(KEYS.clients).find((c) => c.id === id),
    [],
  );

  const registerClient = useCallback(
    (id: string, data: Omit<ClientProfile, "id">): ClientProfile => {
      const client: ClientProfile = { ...data, id };
      const clients = load<ClientProfile>(KEYS.clients);
      clients.push(client);
      save(KEYS.clients, clients);
      refresh();
      return client;
    },
    [refresh],
  );

  // ── Projects ──────────────────────────────────────────────────────────────

  const getProjects = useCallback((): Project[] => load(KEYS.projects), []);

  const getProject = useCallback(
    (id: string): Project | undefined =>
      load<Project>(KEYS.projects).find((p) => p.id === id),
    [],
  );

  const createProject = useCallback(
    (
      data: Omit<
        Project,
        | "id"
        | "createdAt"
        | "status"
        | "rawFootageLink"
        | "finalVideoLink"
        | "selectedEditorId"
      >,
    ): Project => {
      const project: Project = {
        ...data,
        id: generateId(),
        status: "Open",
        rawFootageLink: "",
        finalVideoLink: "",
        selectedEditorId: null,
        createdAt: new Date().toISOString(),
      };
      const projects = load<Project>(KEYS.projects);
      projects.push(project);
      save(KEYS.projects, projects);

      // Notify all editors
      const editors = load<EditorProfile>(KEYS.editors);
      const notifications = load<Notification>(KEYS.notifications);
      for (const editor of editors) {
        notifications.push({
          id: generateId(),
          editorId: editor.id,
          message: `New project posted: "${project.title}" — Budget $${project.budgetMin}–$${project.budgetMax}`,
          projectId: project.id,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
      save(KEYS.notifications, notifications);
      refresh();
      return project;
    },
    [refresh],
  );

  const updateProject = useCallback(
    (id: string, patch: Partial<Project>): void => {
      const projects = load<Project>(KEYS.projects);
      const idx = projects.findIndex((p) => p.id === id);
      if (idx >= 0) {
        projects[idx] = { ...projects[idx], ...patch };
        save(KEYS.projects, projects);
        refresh();
      }
    },
    [refresh],
  );

  // ── Bids ──────────────────────────────────────────────────────────────────

  const getBids = useCallback((): Bid[] => load(KEYS.bids), []);

  const getBidsForProject = useCallback(
    (projectId: string): Bid[] =>
      load<Bid>(KEYS.bids).filter((b) => b.projectId === projectId),
    [],
  );

  const getBidsForEditor = useCallback(
    (editorId: string): Bid[] =>
      load<Bid>(KEYS.bids).filter((b) => b.editorId === editorId),
    [],
  );

  const submitBid = useCallback(
    (data: Omit<Bid, "id" | "createdAt">): Bid => {
      const bid: Bid = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      const bids = load<Bid>(KEYS.bids);
      bids.push(bid);
      save(KEYS.bids, bids);
      refresh();
      return bid;
    },
    [refresh],
  );

  const selectWinner = useCallback(
    (projectId: string, _bidId: string, editorId: string): void => {
      updateProject(projectId, {
        status: "InProgress",
        selectedEditorId: editorId,
      });
      // Keep all bids visible; project status change indicates winner
      refresh();
    },
    [updateProject, refresh],
  );

  // ── Reviews ───────────────────────────────────────────────────────────────

  const getReviews = useCallback((): Review[] => load(KEYS.reviews), []);

  const getReviewsForEditor = useCallback(
    (editorId: string): Review[] =>
      load<Review>(KEYS.reviews).filter((r) => r.editorId === editorId),
    [],
  );

  const addReview = useCallback(
    (data: Omit<Review, "id" | "createdAt">): void => {
      const review: Review = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      const reviews = load<Review>(KEYS.reviews);
      reviews.push(review);
      save(KEYS.reviews, reviews);

      // Recalculate editor rating
      const editors = load<EditorProfile>(KEYS.editors);
      const idx = editors.findIndex((e) => e.id === data.editorId);
      if (idx >= 0) {
        const allEditorReviews = reviews.filter(
          (r) => r.editorId === data.editorId,
        );
        const totalScore = allEditorReviews.reduce((s, r) => s + r.score, 0);
        const reviewCount = allEditorReviews.length;
        editors[idx] = {
          ...editors[idx],
          totalScore,
          reviewCount,
          rating: computeRating(totalScore, reviewCount),
        };
        save(KEYS.editors, editors);
      }
      refresh();
    },
    [refresh],
  );

  // ── Notifications ─────────────────────────────────────────────────────────

  const getNotificationsForEditor = useCallback(
    (editorId: string): Notification[] =>
      load<Notification>(KEYS.notifications)
        .filter((n) => n.editorId === editorId)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [],
  );

  const markAllNotificationsRead = useCallback(
    (editorId: string): void => {
      const notifications = load<Notification>(KEYS.notifications);
      const updated = notifications.map((n) =>
        n.editorId === editorId ? { ...n, isRead: true } : n,
      );
      save(KEYS.notifications, updated);
      refresh();
    },
    [refresh],
  );

  // ── Identity helpers ──────────────────────────────────────────────────────

  const getUserRole = useCallback(
    (principalId: string): "editor" | "client" | "none" => {
      const isEditor = load<EditorProfile>(KEYS.editors).some(
        (e) => e.id === principalId,
      );
      if (isEditor) return "editor";
      const isClient = load<ClientProfile>(KEYS.clients).some(
        (c) => c.id === principalId,
      );
      if (isClient) return "client";
      return "none";
    },
    [],
  );

  return {
    // Editors
    getEditors,
    getEditor,
    saveEditor,
    registerEditor,
    // Clients
    getClients,
    getClient,
    registerClient,
    // Projects
    getProjects,
    getProject,
    createProject,
    updateProject,
    // Bids
    getBids,
    getBidsForProject,
    getBidsForEditor,
    submitBid,
    selectWinner,
    // Reviews
    getReviews,
    getReviewsForEditor,
    addReview,
    // Notifications
    getNotificationsForEditor,
    markAllNotificationsRead,
    // Helpers
    getUserRole,
    generateId,
  };
}
