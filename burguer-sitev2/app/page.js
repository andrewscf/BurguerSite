'use client'

import '../components/DisplayMenu.css'
import { Fragment } from 'react';
import Main from '../components/Main';

export default function Home() {
  return (
    <Fragment>
      <div className="flex justify-center" id='overlay'></div>
      <div className="mx-auto text-center max-w-2xl bg-amber-50">
        <div id='overlays'></div>
        <Main/>
      </div>
    </Fragment>
  )
}
