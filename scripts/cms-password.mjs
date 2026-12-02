import { randomBytes } from "node:crypto";
import { hashPassword } from "../app/cms/password.mjs";

const password = randomBytes(21).toString("base64url");
console.log("Save this new admin password in your password manager:", password);
console.log("Set this server environment variable:", `CMS_ADMIN_PASSWORD_HASH=${await hashPassword(password)}`);
