import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";

import { closeSession, openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { openApp } from "./app.tsx";

beforeEach(async () => {
  closeSession();
  await i18n.changeLanguage("en");
});

/** The text the owner accepted (ticket 0044, wireframe D-A-TexteEntier), block after block. */
const ACCEPTED_FRENCH = [
  "Vos données",
  "Ce que MuseFlow garde de vous, qui peut le lire, et comment tout arrêter.",
  "Une IA lit vos écoutes",
  "Elle reçoit vos titres, l'époque où vous les écoutiez et vos notes, pour créer votre profil et vos playlists. MuseFlow n'y joint ni votre nom ni votre email.",
  "Vos écoutes et vos notes sont gardées",
  "Avec votre email, vos profils et vos playlists, tant que votre compte existe.",
  "Une personne peut les lire",
  "Celle qui vous a donné accès : c'est toute l'équipe d'administration. Elle peut tout voir, sauf votre mot de passe. Mais ne vous inquiétez pas, elle a mieux à faire que d'espionner votre dernière écoute !",
  "Vous pouvez supprimer votre compte",
  "Demandez-le à cette même personne, sans rancune. Vos données sont effacées, leurs sauvegardes en 3 jours environ. Il reste quelques traces, et vos playlists chez votre fournisseur musical.",
  "En détail",
  "Ce qui est gardé",
  "Votre compte : votre email, votre langue, vos réglages. Votre mot de passe est transformé : personne ne peut le relire, nous non plus.",
  "Vos écoutes : les titres écoutés et ceux que vous avez passés, avec le jour et l'heure.",
  "Vos goûts : vos notes, les artistes et les titres que vous avez exclus, vos profils.",
  "Vos playlists : leurs titres, ce que vous avez écrit pour les créer, et votre avis. L'avis reste si vous supprimez la playlist.",
  "Le reste : l'accès que votre fournisseur musical a donné à MuseFlow, vos connexions, votre budget IA, les tâches lancées, et de quoi prévenir votre appareil si vous l'avez demandé.",
  "Votre fichier d'écoutes",
  "Celui que vous demandez à votre fournisseur musical est bavard : il contient aussi votre adresse IP, votre pays et vos appareils. MuseFlow ne retient rien de tout cela.",
  "Mais le fichier entier est stocké chez un hébergeur le temps de l'import : quelques minutes en général, 3 jours au plus. Puis il est effacé.",
  "Qui reçoit quoi",
  "L'IA : un intermédiaire, puis l'entreprise qui fait tourner l'IA. Ils reçoivent vos titres, l'époque où vous les écoutiez, vos notes, vos exclusions, votre profil, et ce que vous écrivez pour une playlist. Une envie de jazz, oui ; un secret, non.",
  "Ce que l'IA en garde : MuseFlow ne choisit que des entreprises qui s'engagent à ne pas entraîner leur IA avec vos données. Certaines peuvent garder un temps ce qu'elles reçoivent, pour repérer les abus : chacune a ses règles. Ce sont leurs engagements : MuseFlow ne peut pas les vérifier.",
  "Votre fournisseur musical : les titres cherchés, vos playlists, ce que vous lancez. Les pochettes viennent de chez lui : il voit l'adresse IP de votre appareil.",
  "Les hébergeurs : ils font tourner le serveur et gardent l'app, les sauvegardes et le fichier envoyé. Ils pourraient techniquement lire ce qu'ils stockent.",
  "Les messages : le service d'envoi des emails voit votre adresse et le message. Pour les notifications, le service de votre navigateur sait que votre appareil est prévenu et quand, mais pas de quoi.",
  "Supprimer son compte, et ce qui reste",
  "Comment : demandez-le à la personne qui vous a donné accès.",
  "Les sauvegardes : effacées en 3 jours, plus tard si une nouvelle sauvegarde échoue.",
  "Les titres : leur nom reste dans le catalogue commun, sans lien avec votre compte.",
  "Les journaux du serveur : des traces techniques, avec parfois le nom d'une playlist ou d'un artiste, très rarement un email. Elles s'effacent peu à peu, sans date fixe.",
  "Chez les autres : les emails déjà reçus, et ce que l'IA a pu garder.",
  "À faire vous-même, chez votre fournisseur musical : supprimer vos playlists, et retirer l'accès de MuseFlow dans les applications de votre compte.",
  "Une question, une copie de vos données",
  "Demandez à la personne qui vous a donné accès à MuseFlow. Pas de robot au guichet : elle vous répondra elle-même, et peut vous envoyer une copie.",
];

// The spaces before French punctuation may or may not break a line.
const plain = (text: string | null) => text?.replace(/\s/g, " ");

test("in French, the page is the accepted text, word for word", async () => {
  await i18n.changeLanguage("fr");

  openApp("/privacy");

  await screen.findByRole("heading", { level: 1 });
  expect(plain(screen.getByRole("main").textContent)).toBe(plain(ACCEPTED_FRENCH.join("")));
});

test("an address corrected after the link was sent is the one found again after reading Your data", async () => {
  sessionStorage.setItem("museflow.sentAddress", "first@example.com");
  const router = openApp("/register");
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: "second@example.com" } });

  fireEvent.click(screen.getByRole("link", { name: "What happens to your data" }));
  await screen.findByRole("heading", { name: "Your data" });
  router.history.back();

  expect(await screen.findByLabelText("Email")).toHaveValue("second@example.com");
});

test.each([
  {
    language: "fr",
    title: "Vos données",
    ai: "Une IA lit vos écoutes",
    how: "demandez-le à la personne qui vous a donné accès.",
    remains: "leur nom reste dans le catalogue commun, sans lien avec votre compte.",
    back: "Créer un compte",
  },
  {
    language: "en",
    title: "Your data",
    ai: "An AI reads what you listen to",
    how: "ask the person who gave you access.",
    remains: "their names stay in the shared catalogue, with no link to your account.",
    back: "Create an account",
  },
  {
    language: "es",
    title: "Tus datos",
    ai: "Una IA lee tus escuchas",
    how: "pídeselo a la persona que te dio acceso.",
    remains: "su nombre se queda en el catálogo común, sin relación con tu cuenta.",
    back: "Crear una cuenta",
  },
])(
  "in $language, the page says an AI reads the history, how to delete the account and what stays",
  async ({ language, title, ai, how, remains, back }) => {
    await i18n.changeLanguage(language);

    openApp("/privacy");

    expect(await screen.findByRole("heading", { name: title })).toBeVisible();
    expect(screen.getByRole("heading", { name: ai })).toBeVisible();
    // Folded, but there: jsdom reads what a click would unfold.
    expect(screen.getByText(how, { exact: false })).toBeInTheDocument();
    expect(screen.getByText(remains, { exact: false })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: back })).toBeVisible();
    expect(document.title).toBe(`${title} · MuseFlow`);
  },
);

test("a session that ends while the page is read leaves it there, without the entries", async () => {
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
  const router = openApp("/privacy");
  expect(await screen.findByRole("navigation", { name: "Main menu" })).toBeVisible();

  // As a logout in another tab would.
  closeSession();

  await waitFor(() => expect(screen.queryByRole("navigation", { name: "Main menu" })).not.toBeInTheDocument());
  expect(screen.getByRole("heading", { name: "Your data" })).toBeVisible();
  fireEvent.click(screen.getByRole("link", { name: "Create an account" }));
  expect(await screen.findByRole("button", { name: "Get the link" })).toBeVisible();
  expect(router.state.location.pathname).toBe("/register");
});
