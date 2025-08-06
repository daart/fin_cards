# Financial Cards Dashboard

This is a responsive, single-page web application built with React and TypeScript that displays a dashboard of financial data cards. It showcases ratings summaries, factor grades, and quantitative rankings for financial assets, with special features available for premium users.

## Tech Stack

- **Framework**: [React](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Bundler**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Data Fetching & State Management**: [TanStack Query](https://tanstack.com/query/latest) (React Query)
- **Testing**: [Jest](https://jestjs.io/) & [React Testing Library](https://testing-library.com/)
- **Linting**: [ESLint](https://eslint.org/)

---

## Project Structure

The project follows a feature-based directory structure that promotes separation of concerns and scalability.

```
fin_cards/
├── public/
├── src/
│   ├── api/                # Data fetching logic, separated by feature
│   │   └── factor-grades/
│   │       ├── hooks.ts    # React Query hooks
│   │       ├── keys.ts     # Query keys for caching
│   │       ├── requests.ts # Raw fetch requests
│   │       └── selectors.ts# Data transformation logic
│   ├── components/         # Reusable React components
│   │   ├── card-section/   # Composable section wrapper with error boundary
│   │   ├── factor-grades/  # FactorGrades card component and its state hook
│   │   └── ...
│   ├── context/            # Global state management (React Context)
│   ├── interfaces/         # Shared TypeScript interfaces
│   ├── testing-utils/      # Custom renderers and mock data for tests
│   ├── __tests__/          # Global tests (e.g., performance)
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── jest.config.js
├── tailwind.config.js
└── vite.config.ts
```

---

## Available Scripts

In the project directory, you can run the following commands:

### `npm run dev` or `npm start`

Runs the app in development mode. Open [http://localhost:5173](http://localhost:5173) (or the port specified in your terminal) to view it in the browser. The page will reload if you make edits.

### `npm test`

Launches the test runner in the interactive watch mode.

#### `npm test -- --coverage`

Runs all tests and generates a test coverage report, which can be found in the `coverage/` directory. This is useful for identifying untested parts of the codebase.

### `npm run build`

Builds the app for production to the `dist` folder. It correctly bundles React in production mode and optimizes the build for the best performance, including minification and compression.

### `npm run preview`

Serves the production build locally. This is a great way to check the final production output before deploying.

### `npm run lint`

Runs the ESLint linter to identify and report on patterns found in the code, helping to maintain code quality and consistency.

---

## Architectural Patterns

### API Structure

The `src/api` directory is organized by feature (e.g., `user`, `factor-grades`). Each feature module contains:

- **`requests.ts`**: Contains the raw `fetch` logic for communicating with the API endpoint.
- **`keys.ts`**: Defines query keys for TanStack Query, ensuring consistent caching and invalidation.
- **`hooks.ts`**: Exposes custom React Query hooks (e.g., `useFactorGrades`) that abstract away the data-fetching logic from the UI components.
- **`selectors.ts`**: Contains pure functions for transforming the raw API data into the shape required by the UI.

### Styling & Transitions

- **Utility-First CSS**: [Tailwind CSS](https://tailwindcss.com/) is used for all styling, enabling rapid development with a consistent design system.
- **Responsive Design**: The application is fully responsive, using Tailwind's responsive prefixes (`md:`, `sm:`) to adapt to screen sizes from mobile to desktop.
- **Smooth Transitions**: CSS transitions are used to smoothly handle changes in height and opacity as content loads or appears, improving the user experience and preventing jarring layout shifts.
