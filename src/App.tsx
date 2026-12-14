import { Route, Switch } from "wouter"
import { Layout } from "@/components/layout/Layout"
import { ComponentSearchProvider } from "@/components/showcase/ComponentSearchModal"
import { ComponentPage } from "@/pages/ComponentPage"
import { Components } from "@/pages/Components"
import { Home } from "@/pages/Home"
import { NotFound } from "@/pages/NotFound"
import { PageDetail } from "@/pages/PageDetail"
import { Pages } from "@/pages/Pages"
import { PreviewPage } from "@/pages/PreviewPage"

export function App() {
  return (
    <ComponentSearchProvider>
      <Layout>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/components" component={Components} />
          <Route path="/components/:slug" component={ComponentPage} />
          <Route path="/pages" component={Pages} />
          <Route path="/pages/:slug" component={PageDetail} />
          <Route path="/preview/:slug" component={PreviewPage} />
          <Route component={NotFound} />
        </Switch>
      </Layout>
    </ComponentSearchProvider>
  )
}

export default App
