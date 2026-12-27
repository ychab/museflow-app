/** Why an action failed, in the terms a screen needs to say it. */
export interface Failure {
  /** The API's code, `network` when it could not be reached, or null when the answer makes no sense. */
  code: string | null;
  /** How long to wait before another try, when the API says so. */
  waitSeconds: number | null;
  /** The fields the API refused. */
  fields: string[];
}
