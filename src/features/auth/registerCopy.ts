import type { Locale } from "../preferences/locale";

const en = {
  createAccount: "Create an account",
  creatingAccount: "Creating your account…",
  existingAccount: "Sign in with an existing account",
  usernameHint: "Use 3–64 characters from a–z, 0–9, dots, underscores or hyphens. Start with a letter or number.",
  passwordHint: "Use 12–128 UTF-8 bytes. Accents and emoji can use more than one byte each.",
  registrationInvalid: "Check the username and password requirements, then try again.",
  usernameTaken: "This username is unavailable. Try another or sign in with your existing account.",
  rateLimited: "Too many attempts. Wait a moment, then try again.",
};

export const registerCopy: Record<Locale, typeof en> = {
  en,
  es: {
    createAccount: "Crear una cuenta",
    creatingAccount: "Creando tu cuenta…",
    existingAccount: "Acceder con una cuenta existente",
    usernameHint: "Usa entre 3 y 64 letras minúsculas sin acentos, números, puntos, guiones bajos o guiones. Empieza con una letra o un número.",
    passwordHint: "Usa entre 12 y 128 bytes UTF-8. Las letras con tilde y los emojis pueden ocupar varios bytes.",
    registrationInvalid: "Revisa los requisitos del usuario y la contraseña e inténtalo de nuevo.",
    usernameTaken: "Este usuario no está disponible. Prueba con otro o inicia sesión con tu cuenta.",
    rateLimited: "Demasiados intentos. Espera un momento y vuelve a intentarlo.",
  },
  de: {
    createAccount: "Konto erstellen",
    creatingAccount: "Konto wird erstellt…",
    existingAccount: "Mit bestehendem Konto anmelden",
    usernameHint: "Verwenden Sie 3–64 Kleinbuchstaben von a bis z, Ziffern, Punkte, Unterstriche oder Bindestriche. Beginnen Sie mit einem Buchstaben oder einer Ziffer.",
    passwordHint: "Verwenden Sie 12–128 UTF-8-Bytes. Umlaute und Emojis können mehrere Bytes belegen.",
    registrationInvalid: "Prüfen Sie die Anforderungen für Benutzername und Passwort und versuchen Sie es erneut.",
    usernameTaken: "Dieser Benutzername ist nicht verfügbar. Wählen Sie einen anderen oder melden Sie sich mit Ihrem Konto an.",
    rateLimited: "Zu viele Versuche. Warten Sie einen Moment und versuchen Sie es erneut.",
  },
  fr: {
    createAccount: "Créer un compte",
    creatingAccount: "Création de votre compte…",
    existingAccount: "Se connecter avec un compte existant",
    usernameHint: "Utilisez 3 à 64 lettres minuscules non accentuées, chiffres, points, tirets bas ou tirets. Commencez par une lettre ou un chiffre.",
    passwordHint: "Utilisez 12 à 128 octets UTF-8. Les accents et les émojis peuvent occuper plusieurs octets.",
    registrationInvalid: "Vérifiez les exigences pour l’identifiant et le mot de passe, puis réessayez.",
    usernameTaken: "Cet identifiant est indisponible. Choisissez-en un autre ou connectez-vous à votre compte.",
    rateLimited: "Trop de tentatives. Patientez un instant avant de réessayer.",
  },
  it: {
    createAccount: "Crea un account",
    creatingAccount: "Creazione dell’account…",
    existingAccount: "Accedi con un account esistente",
    usernameHint: "Usa da 3 a 64 lettere minuscole non accentate, numeri, punti, trattini bassi o trattini. Inizia con una lettera o un numero.",
    passwordHint: "Usa da 12 a 128 byte UTF-8. Le lettere accentate e le emoji possono occupare più byte.",
    registrationInvalid: "Controlla i requisiti del nome utente e della password e riprova.",
    usernameTaken: "Il nome utente non è disponibile. Scegline un altro o accedi con il tuo account.",
    rateLimited: "Troppi tentativi. Attendi un momento e riprova.",
  },
};
