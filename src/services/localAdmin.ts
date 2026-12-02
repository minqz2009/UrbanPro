import type { SiteContent } from '../hooks/useContent';

export function isLocalAdmin() {
  return typeof window !== 'undefined' &&
    (import.meta.env.DEV || !['urbanprogroup.com.au', 'urbanproplumbing.com.au'].includes(window.location.hostname));
}

function openDraft(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('urbanpro-local-admin', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadLocalContent(): Promise<SiteContent | undefined> {
  const db = await openDraft();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction('drafts').objectStore('drafts').get('site');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export async function saveLocalContent(content: SiteContent): Promise<void> {
  const db = await openDraft();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('drafts', 'readwrite');
      transaction.objectStore('drafts').put(content, 'site');
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}
