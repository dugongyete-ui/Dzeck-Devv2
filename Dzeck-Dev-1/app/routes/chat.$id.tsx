import { json, type LoaderFunctionArgs } from '@remix-run/node';
import { default as IndexRoute } from './_index';

export async function loader(args: LoaderFunctionArgs) {
  const ctx = args.context as any;
  const isAuthenticated = ctx?.isAuthenticated || false;
  const user = ctx?.user || null;
  return json({ id: args.params.id, isAuthenticated, user });
}

export default IndexRoute;
