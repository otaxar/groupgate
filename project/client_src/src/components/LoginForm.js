import { AuthHeroIllustration } from '../assets/Illustrations';
import React from 'react';
import { Button, Form, Grid, Header, Message, Segment } from 'semantic-ui-react';
import { Link } from 'react-router-dom';
import Validator from 'validator';
import InlineError from './messages/InlineError';
import axiosInstance from '../lib/axiosInstance';
import Auth from '../lib/Auth';

class LoginForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      data: { email: '', password: '' },
      invalidCredsHidden: true,
      loading: false,
      errors: {}
    };
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
    this.validate = this.validate.bind(this);
  }

  onChange(e) {
    var name = e.target.name;
    var value = e.target.value;
    var data = this.state.data;
    data[name] = value;
    this.setState({ data: data });
  }

  onSubmit(event) {
    event.preventDefault();
    var errors = this.validate(this.state.data);
    this.setState({ errors: errors });

    if (Object.keys(errors).length === 0) {
      this.setState({ loading: true, invalidCredsHidden: true });
      var self = this;
      axiosInstance.post('/Users/login', {
        email: self.state.data.email,
        password: self.state.data.password
      })
        .then(function(response) {
          if (response.status === 200) {
            Auth.authenticateUser(response.data);
            self.props.onSignIn('Welcome back!');
          }
        })
        .catch(function(error) {
          self.setState({ loading: false });
          if (error.response && error.response.status === 401) {
            self.setState({ invalidCredsHidden: false });
            setTimeout(function() {
              self.setState({ invalidCredsHidden: true });
            }, 10000);
          } else if (error.response && error.response.data && error.response.data.error) {
            self.setState({ invalidCredsHidden: false });
            setTimeout(function() {
              self.setState({ invalidCredsHidden: true });
            }, 10000);
          }
        });
    }
  }

  validate(data) {
    var errors = {};
    if (!Validator.isEmail(data.email)) errors.email = 'Invalid email';
    if (!data.password) errors.password = "Can't be blank";
    return errors;
  }

  render() {
    var data = this.state.data;
    var errors = this.state.errors;
    var loading = this.state.loading;
    var invalidCredsHidden = this.state.invalidCredsHidden;

    var styleContent = '\n  body > div,\n  body > div > div,\n  body > div > div > div.login-form {\n    height: 100%;\n  }\n';

    return React.createElement('div', { className: 'login-form' },
      React.createElement('style', null, styleContent),
      React.createElement('div', { style: { padding: '10px 16px 32px 16px' } },
        React.createElement(AuthHeroIllustration, { mode: 'login' }),
        React.createElement('div', { style: { maxWidth: 380, margin: '0 auto', textAlign: 'center' } },
          React.createElement(Header, { as: 'h2', color: 'teal', textAlign: 'center' }, ' Sign into your account'),
          React.createElement(Form, { className: 'ui form center', onSubmit: this.onSubmit, loading: loading },
            React.createElement(Segment, { stacked: true },
              React.createElement(Message, { className: 'center', compact: true, negative: true, hidden: invalidCredsHidden },
                React.createElement(Message.Header, null, 'Invalid Email or Password')
              ),
              React.createElement(Form.Field, { error: !!errors.email },
                React.createElement(Form.Input, {
                  type: 'email', id: 'loginEmail', name: 'email', className: 'login-form-control', fluid: true,
                  icon: 'mail', iconPosition: 'left', placeholder: 'E-mail address', value: data.email, onChange: this.onChange
                }),
                errors.email && React.createElement(InlineError, { text: errors.email })
              ),
              React.createElement(Form.Field, { error: !!errors.password },
                React.createElement(Form.Input, {
                  type: 'password', id: 'password', name: 'password', className: 'login-form-control',
                  icon: 'lock', iconPosition: 'left', placeholder: 'Password', value: data.password, onChange: this.onChange
                }),
                errors.password && React.createElement(InlineError, { text: errors.password })
              ),
              React.createElement(Button, { color: 'teal', fluid: true, size: 'large' }, 'Sign In')
            )
          ),
          React.createElement(Message, null,
            'Don', '\'', 't have an account yet? ',
            React.createElement(Link, { to: '/sign_up' }, 'Sign Up')
          )
        )
      )
    );
  }
}

export default LoginForm;
