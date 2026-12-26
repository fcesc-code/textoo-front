# TEXTOO

## Purpose

Textoo is a web application for teaching and learning languages. It is based on well established activities focused on language and aims to give them new
momentum by making dynamic activities for groups or individuals that can be both fun and educational. A specific focus is given to learning metrics and other
features that highlight focus the activity towards education rather than pure passtime gamification.

Although this code is public, it is subject to [creative commons license](https://github.com/fcesc-code/pre/blob/main/LICENSE.md). The project is also open for
contributions from July 2022.

This application is developed as the final project for the
[Web apps and sites development Master](https://estudis.uoc.edu/ca/masters-universitaris/desenvolupament-llocs-aplicacions-web/presentacio)
by [Universitat Oberta de Catalunya](http://uoc.edu). \

## Where it is

- **The web:** <https://textoo-fcd1f.web.app>
- **The code of the web:** this repository, made with [Angular](https://angular.dev).
- **The code of the API:** [textoo-back](https://github.com/fcesc-code/textoo-back), made with [NestJS](https://nestjs.com).

## How it works

```mermaid
flowchart LR
  web[Web<br>textoo-front] -->|users, activities, results,<br>classes and group games| api[API<br>textoo-back]
  api --> mongo[(MongoDB)]
  api -->|group games| firestore[(Firestore)]
  firestore -->|each change,<br>in real time| web
```

Each part of `src/app` is a module:

| Folder | What it has |
| --- | --- |
| `activities-global` | The lists of activities, with their filters. |
| `activities-shared` | What all the types of activity share: the editor, the results and the review of the answers. |
| `activity-best-option`, `activity-select-text` | How each type is played and edited. |
| `group-sync` | The group games. |
| `progress` | The progress of each person, and the results of the students for who creates the activities. |
| `classes` | The classes, that the students join with a code. |
| `user`, `auth` | The accounts and the sessions. |
| `shared` | The menu, the buttons and other pieces that all of them use. |

## How to start it

It needs [Node.js](https://nodejs.org) 24.

1. `npm ci` installs the packages.
2. `npm start` opens the web at <http://localhost:4200>. It needs the API at <http://localhost:3000>: see how to start it in [textoo-back](https://github.com/fcesc-code/textoo-back).

To play group games, `npm run firestore` starts a Firestore in your computer, which needs Java 21 or later. The API has to use it too. The real one is never used to develop.

The browsers can only see the games, with the rules of `firestore.rules`: the API makes the changes. `npm run test:rules` checks the rules, and `npm run deploy:rules` publishes them.

| Command | What it does |
| --- | --- |
| `npm start` | Starts the web, and updates it with each change. |
| `npm run lint` | Looks for mistakes with ESLint. |
| `npm run test:ci` | Runs the tests once. `npm test` runs them again with each change. |
| `npm run build` | Makes in `dist/textoo` the files that are published. |

## How it is published

Each pull request passes the linter, the tests and the build. When it is merged into `main`, the web is published and checked. If a version is wrong, revert its pull request.

## When something fails

The site tells the API what fails in the browsers, without saying who it was. The README of [textoo-back](https://github.com/fcesc-code/textoo-back#when-something-fails) says where to see it.

## License

This application is developed under the creative commons license. Check out the details in the [LICENSE](https://github.com/fcesc-code/textoo-front/blob/main/LICENSE.md) :open_book:.

## Contributions

Do you want to suggest a new feature, or have you found a mistake? Open an [issue](https://github.com/fcesc-code/textoo-front/issues).

## Credits

Professor: César Pablo Córcoles Briongos.

Tutor: Carles Arnal Castello.

Wherever appropriate, credit is given to author as a comment in specific file.

## Author

Francesc Brugarolas, [Github repo](https://github.com/fcesc-code/)

March 2022.
