import { HttpErrorResponse } from '@angular/common/http';

export interface ParsedApiError {
  /** General message to show at the top of a form. */
  message: string;
  /** Validation messages keyed by field name (HTTP 422). */
  fields: Record<string, string>;
}

export interface ParseApiErrorOptions {
  /** Message for HTTP 401 (e.g. wrong email or password on the login page). */
  unauthorizedMessage?: string;
  /** Message for HTTP 5xx. */
  serverErrorMessage?: string;
}

/** Turns an HttpErrorResponse from the Laravel backend into messages the UI can show. */
export function parseApiError(error: unknown, options: ParseApiErrorOptions = {}): ParsedApiError {
  if (!(error instanceof HttpErrorResponse)) {
    return { message: 'حدث خطأ غير متوقع، حاول مرة أخرى.', fields: {} };
  }

  if (error.status === 0) {
    return {
      message: 'تعذّر الاتصال بالخادم. تأكد من تشغيل الباك إند ومن صحة رابط الـ API.',
      fields: {},
    };
  }

  const body = error.error as { message?: unknown; errors?: Record<string, string[]> } | null;

  if (error.status === 422) {
    const fields: Record<string, string> = {};
    for (const [field, messages] of Object.entries(body?.errors ?? {})) {
      if (messages.length > 0) {
        fields[field] = messages[0];
      }
    }
    return { message: 'يرجى تصحيح الحقول المحددة ثم المحاولة مرة أخرى.', fields };
  }

  if (error.status === 401) {
    return { message: options.unauthorizedMessage ?? 'انتهت الجلسة أو لا تملك صلاحية الوصول.', fields: {} };
  }

  if (error.status >= 500) {
    return { message: options.serverErrorMessage ?? 'حدث خطأ في الخادم، حاول لاحقاً.', fields: {} };
  }

  const serverMessage = typeof body?.message === 'string' && body.message ? body.message : null;
  return { message: serverMessage ?? 'تعذّر تنفيذ الطلب.', fields: {} };
}
