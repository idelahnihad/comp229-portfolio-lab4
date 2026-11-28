import ResourcePage from '../components/ResourcePage';
import { resources } from '../resources';

export default function ProjectsPage() {
  return <ResourcePage config={resources.projects} />;
}
