import { Suspense, createElement, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import Home from "../../pages/Home.jsx";
import Breadcrumbs from "../../components/ui/Breadcrumbs.jsx";
import Seo from "../../components/Seo.jsx";
import { ROUTE_PATHS, isDemoPath } from "../paths.js";

// Everything below the landing page is split out of the initial bundle.
const NotFound = lazy(() => import("../../pages/NotFound.jsx"));
const About = lazy(() => import("../../pages/About.jsx"));
const CaseContaGo = lazy(() => import("../../pages/CaseContaGO.jsx"));
const CaseFares = lazy(() => import("../../pages/CaseFares.jsx"));
const Contact = lazy(() => import("../../pages/Contact.jsx"));
const Projects = lazy(() => import("../../pages/Projects.jsx"));
const DemoAutomation = lazy(() => import("../../pages/demos/DemoAutomation.jsx"));
const DemoBlog = lazy(() => import("../../pages/demos/DemoBlog.jsx"));
const DemoBlogPost = lazy(() => import("../../pages/demos/DemoBlogPost.jsx"));
const DemoDashboard = lazy(() => import("../../pages/demos/DemoDashboard.jsx"));
const DemoHub = lazy(() => import("../../pages/demos/DemoHub.jsx"));
const DemoLogin = lazy(() => import("../../pages/demos/DemoLogin.jsx"));

function localizedPaths(routeKey) {
  const route = ROUTE_PATHS[routeKey];
  if (!route) return [];

  return route.es === route.en ? [route.es] : [route.es, route.en];
}

const ROUTE_DEFINITIONS = [
  { key: "home", Component: Home },
  { key: "projects", Component: Projects },
  { key: "about", Component: About },
  { key: "contact", Component: Contact },
  { key: "caseFares", Component: CaseFares },
  { key: "caseContaGo", Component: CaseContaGo },
  { key: "demos", Component: DemoHub },
  { key: "demoBlog", Component: DemoBlog },
  { key: "demoBlogPost", Component: DemoBlogPost },
  { key: "demoLogin", Component: DemoLogin },
  { key: "demoDashboard", Component: DemoDashboard },
  { key: "demoAutomation", Component: DemoAutomation },
];

// One frame per route: head metadata, the visible breadcrumb trail and the page.
// Demo sandboxes render full-bleed skins with their own back link, so they get
// structured-data breadcrumbs without the visible trail on top.
function RouteFrame({ routeKey, locale, path, Component }) {
  const showCrumbs = !path || !isDemoPath(path) || routeKey === "demos";

  return (
    <>
      <Seo routeKey={routeKey} locale={locale} pathname={path} />
      {showCrumbs ? <Breadcrumbs routeKey={routeKey} locale={locale} /> : null}
      <Suspense fallback={null}>{createElement(Component, { locale })}</Suspense>
    </>
  );
}

// Centralized route map to keep App.jsx small and simplify future route additions.
export default function AppRoutes({ locale, location }) {
  return (
    <Routes location={location}>
      {ROUTE_DEFINITIONS.flatMap(({ key, Component }) =>
        localizedPaths(key).map((path) => (
          <Route
            key={`${path}:${locale}`}
            path={path}
            element={<RouteFrame routeKey={key} locale={locale} path={path} Component={Component} />}
          />
        )),
      )}
      <Route
        path="*"
        element={
          <RouteFrame
            routeKey="notFound"
            locale={locale}
            path={location?.pathname}
            Component={NotFound}
          />
        }
      />
    </Routes>
  );
}
