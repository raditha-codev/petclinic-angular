/*
 *
 *  * Copyright 2016-2018 the original author or authors.
 *  *
 *  * Licensed under the Apache License, Version 2.0 (the "License");
 *  * you may not use this file except in compliance with the License.
 *  * You may obtain a copy of the License at
 *  *
 *  *      http://www.apache.org/licenses/LICENSE-2.0
 *  *
 *  * Unless required by applicable law or agreed to in writing, software
 *  * distributed under the License is distributed on an "AS IS" BASIS,
 *  * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  * See the License for the specific language governing permissions and
 *  * limitations under the License.
 *
 */

import {HttpErrorResponse, HttpHeaders} from '@angular/common/http';
import {Observable} from 'rxjs';

import {HttpErrorHandler} from './error.service';

describe('HttpErrorHandler', () => {
  let handler: HttpErrorHandler;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    handler = new HttpErrorHandler();
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  function captureError(observable: Observable<unknown>): unknown {
    let emitted = false;
    let completed = false;
    let error: unknown;
    observable.subscribe({
      next: () => (emitted = true),
      error: (e) => (error = e),
      complete: () => (completed = true),
    });
    expect(emitted, 'should not emit a value').toBe(false);
    expect(completed, 'should not complete').toBe(false);
    return error;
  }

  function serverError(headers?: HttpHeaders): HttpErrorResponse {
    return new HttpErrorResponse({error: 'Bad Request', status: 400, statusText: 'Bad Request', headers});
  }

  it('uses the ErrorEvent message for client-side / network errors', () => {
    const error = new HttpErrorResponse({
      error: new ErrorEvent('NetworkError', {message: 'connection refused'}),
      status: 0,
    });

    expect(captureError(handler.handleError('OwnerService', 'getOwners')(error))).toBe('connection refused');
  });

  it('builds a message from status and body for HttpErrorResponse server errors', () => {
    const error = new HttpErrorResponse({error: 'boom', status: 500, statusText: 'Server Error'});

    expect(captureError(handler.handleError('OwnerService', 'getOwners')(error)))
      .toBe('server returned code 500 with body "boom"');
  });

  it('prefers the errorMessage of the first entry of the "errors" header', () => {
    const headers = new HttpHeaders({
      errors: JSON.stringify([
        {objectName: 'owner', fieldName: 'firstName', errorMessage: 'must not be empty'},
        {objectName: 'owner', fieldName: 'lastName', errorMessage: 'second error'},
      ]),
    });

    expect(captureError(handler.handleError('OwnerService', 'addOwner')(serverError(headers))))
      .toBe('must not be empty');
  });

  it('falls back to the default message when the "errors" header is an empty array', () => {
    const headers = new HttpHeaders({errors: '[]'});

    expect(captureError(handler.handleError()(serverError(headers))))
      .toBe('server returned code 400 with body "Bad Request"');
  });

  it('falls back to the default message when the "errors" header is not an array', () => {
    const headers = new HttpHeaders({errors: JSON.stringify({errorMessage: 'not an array'})});

    expect(captureError(handler.handleError()(serverError(headers))))
      .toBe('server returned code 400 with body "Bad Request"');
  });

  it('falls back to the default message when the first error has no errorMessage', () => {
    const headers = new HttpHeaders({errors: JSON.stringify([{fieldName: 'firstName'}])});

    expect(captureError(handler.handleError()(serverError(headers))))
      .toBe('server returned code 400 with body "Bad Request"');
  });

  it('throws a SyntaxError when the "errors" header is not valid JSON', () => {
    const headers = new HttpHeaders({errors: 'not-json'});

    expect(() => handler.handleError()(serverError(headers))).toThrowError(SyntaxError);
  });

  it('returns an Observable that errors with the message itself, not an error factory', () => {
    const message = captureError(handler.handleError('S', 'op')(serverError()));

    expect(typeof message).toBe('string');
  });

  it('logs the raw error and a "<service>::<operation> failed" message', () => {
    const error = serverError();

    captureError(handler.handleError('OwnerService', 'getOwners')(error));

    expect(consoleErrorSpy).toHaveBeenCalledWith(error);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'OwnerService::getOwners failed: server returned code 400 with body "Bad Request"');
  });

  it('uses default service and operation names when none are given', () => {
    captureError(handler.handleError()(serverError()));

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      '::operation failed: server returned code 400 with body "Bad Request"');
  });

  it('createHandleError curries the service name into handleError', () => {
    vi.spyOn(handler, 'handleError');

    const handleError = handler.createHandleError('VetService');
    captureError(handleError('getVets', [])(serverError()));

    expect(handler.handleError).toHaveBeenCalledWith('VetService', 'getVets', []);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'VetService::getVets failed: server returned code 400 with body "Bad Request"');
  });
});
