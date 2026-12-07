export interface Env {
  ASSETS: Fetcher;
  ROOM: DurableObjectNamespace;
  /** secret: unlocks presenter and operator controls */
  PRESENTER_KEY: string;
}
