# Not found, and the error page

| Page | When | Status | Shows |
|---|---|---|---|
| The catalogue's not found | The address is no seller's, or the seller has Cellar off | 404 | "This catalogue doesn't exist", "Check the link you were sent." |
| A wine not found | The wine isn't published, or isn't this seller's | 404 | See `wine.md` |
| Not found | `/`, or any other address | 404 | "Page not found" |
| The error page | The API doesn't answer, answers a 5xx or a 429 | 503 | "Something went wrong", "Try again in a moment.", with "Try again", which reloads |

- Every one is `noindex`, without the language switch, in the language `language.md`'s table picks;
  none has the seller's header, except the wine's, whose seller exists, in the seller's language.
- The error page sends the failure to Sentry, with the request's id; the not-found pages send nothing.

| Key | English | Portuguese |
|---|---|---|
| `catalogueNotFound` | This catalogue doesn't exist | Este catálogo não existe |
| `checkLink` | Check the link you were sent. | Confirme o link que recebeu. |
| `pageNotFound` | Page not found | Página não encontrada |
| `errorTitle` | Something went wrong | Algo correu mal |
| `errorBody` | Try again in a moment. | Tente de novo daqui a pouco. |
| `tryAgain` | Try again | Tentar de novo |
