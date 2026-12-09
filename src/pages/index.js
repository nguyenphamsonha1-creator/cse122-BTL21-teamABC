import { getToken } from "../lib/auth";
import { ROUTES } from "../lib/routes";
window.location.replace(getToken() ? ROUTES.dashboard : ROUTES.login);
