import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/figtree/index.css'
import './style.css'
import {App} from './App.jsx'
import {Signup,SIGNUP_PATH} from './components/Signup.jsx'

createRoot(document.getElementById('root')).render(window.location.pathname===SIGNUP_PATH?<Signup/>:<App/>)
