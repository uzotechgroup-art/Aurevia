import { Component, type ReactNode } from 'react';
interface ErrorBoundaryProps { children:ReactNode }
interface ErrorBoundaryState { failed:boolean }
export default class ErrorBoundary extends Component<ErrorBoundaryProps,ErrorBoundaryState> {
 state:ErrorBoundaryState={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error:Error){console.error('Aurevia application error',error);}
 render(){return this.state.failed?<section className="page-width py-16"><h1 className="font-display text-3xl">This workspace could not load.</h1><p className="mt-4 text-muted">Reload the page and check your connection. If the problem continues, contact support. Your persistent backend records are not deleted by refreshing.</p></section>:this.props.children;}
}
