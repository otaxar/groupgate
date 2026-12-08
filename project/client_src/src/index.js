import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter } from 'react-router-dom';
//import './css/style.scss';
import 'semantic-ui-css/semantic.min.css';
import { unregister } from './registerServiceWorker';
import App from './containers/App';

ReactDOM.render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
  document.getElementById('root')
);
unregister();
