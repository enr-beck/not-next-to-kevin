/* Installable app: registers the service worker, looks for new versions and reports them. */

/* How often an open game checks, in milliseconds */
const INTERVAL = 60 * 60 * 1000;

export function startServiceWorker(onOutdated: () => void) {
  const worker = navigator.serviceWorker;
  if (!worker || !import.meta.env.PROD) return;
  /* Browsers do not reliably look for a new offline copy by themselves */
  const update = async () => {
    try {
      await (await worker.register('./service-worker.js', { updateViaCache: 'none' })).update();
    } catch {
      /* No network, or not allowed here. The game runs without it. */
    }
  };
  update();
  const updateIfVisible = () => {
    if (!document.hidden) update();
  };
  setInterval(updateIfVisible, INTERVAL);
  document.addEventListener('visibilitychange', updateIfVisible);

  /* The service worker also changes on the first visit or if the page already came fresh from the network.
     The page is only outdated if the service worker has deleted the files of its own version. */
  const { content: version } = document.querySelector<HTMLMetaElement>('meta[name=version]')!;
  const compare = async () => {
    if (!(await caches.has('not-next-to-kevin-files-' + version))) onOutdated();
  };
  worker.addEventListener('controllerchange', () => {
    /* The browser reports the change before the old files are deleted */
    const { controller } = worker;
    if (!controller) return;
    if (controller.state === 'activated') compare();
    else
      controller.addEventListener('statechange', () => {
        if (controller.state === 'activated') compare();
      });
  });
}
