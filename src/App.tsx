import { Route, Switch } from "wouter"
import { Layout } from "@/components/layout/Layout"
import { ComponentSearchProvider } from "@/components/showcase/ComponentSearchModal"
import { ComponentPage } from "@/pages/ComponentPage"
import { Components } from "@/pages/Components"
import { Home } from "@/pages/Home"
import { NotFound } from "@/pages/NotFound"
import { PreviewPage } from "@/pages/PreviewPage"
import { ToolPage } from "@/pages/ToolPage"
import { Tools } from "@/pages/Tools"

export function App() {
  return (
    <ComponentSearchProvider>
      <Layout>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/tools" component={Tools} />
          <Route path="/tools/:slug" component={ToolPage} />
          <Route path="/components" component={Components} />
          <Route path="/components/:slug" component={ComponentPage} />
          <Route path="/preview/:slug" component={PreviewPage} />
          <Route component={NotFound} />
        </Switch>
      </Layout>
    </ComponentSearchProvider>
  )
}

export default App
