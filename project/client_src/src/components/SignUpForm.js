import { AuthHeroIllustration } from '../assets/Illustrations';
import React from 'react';
import { Button, Form, Grid, Header, Message, Segment } from 'semantic-ui-react';
import { Link } from 'react-router-dom';
import Validator from 'validator';
import InlineError from './messages/InlineError';
import axiosInstance from '../lib/axiosInstance';
import Auth from '../lib/Auth';

class SignUpForm extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      data: { email: '', username: '', password: '', confirmPassword: '' },
      loading: false,
      errors: {},
      errMsgHidden: true,
      errMsg: ''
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
      this.setState({ loading: true, errMsgHidden: true });
      var self = this;
      axiosInstance.post('/Users', {
        email: self.state.data.email,
        password: self.state.data.password
      })
        .then(function(response) {
          if (response.status === 200 || response.status === 201) {
            return axiosInstance.post('/Users/login', {
              email: self.state.data.email,
              password: self.state.data.password
            });
          }
        })
        .then(function(response) {
          if (response && response.status === 200) {
            Auth.authenticateUser(response.data);
            return axiosInstance.post('/userdetails', {
              userId: Auth.getUserId(),
              username: self.state.data.username,
              email: self.state.data.email
            });
          }
        })
        .then(function(udRes) {
          self.props.onSignIn('Account created successfully! Welcome to GroupGate!', udRes && udRes.data);
        })
        .catch(function(error) {
          self.setState({ loading: false });
          if (error.response && error.response.data && error.response.data.error) {
            var msg = error.response.data.error.message || 'Registration failed';
            self.setState({ errMsgHidden: false, errMsg: msg });
          } else {
            self.setState({ errMsgHidden: false, errMsg: 'Registration failed. Please try again.' });
          }
          setTimeout(function() {
            self.setState({ errMsgHidden: true });
          }, 10000);
        });
    }
  }

  validate(data) {
    var errors = {};
    if (!Validator.isEmail(data.email)) errors.email = 'Invalid email';
    if (!data.username) errors.username = "Can't be blank";
    if (!data.password) errors.password = "Can't be blank";
    if (data.password !== data.confirmPassword) errors.confirmPassword = 'Passwords do not match';
    return errors;
  }

  render() {
    var data = this.state.data;
    var errors = this.state.errors;
    var loading = this.state.loading;
    var errMsgHidden = this.state.errMsgHidden;
    var errMsg = this.state.errMsg;

    var styleContent = '\n  body > div,\n  body > div > div,\n  body > div > div > div.signup-form {\n    height: 100%;\n  }\n';

    return React.createElement('div', { className: 'signup-form' },
      React.createElement('style', null, styleContent),
      React.createElement('div', { style: { padding: '10px 16px 32px 16px' } },
        React.createElement(AuthHeroIllustration, { mode: 'signup' }),
        React.createElement('div', { style: { maxWidth: 380, margin: '0 auto', textAlign: 'center' } },
          React.createElement(Header, { as: 'h2', color: 'teal', textAlign: 'center' }, ' Create your account'),
          React.createElement(Form, { className: 'ui form center', onSubmit: this.onSubmit, loading: loading },
            React.createElement(Segment, { stacked: true },
              React.createElement(Message, { className: 'center', compact: true, negative: true, hidden: errMsgHidden },
                React.createElement(Message.Header, null, errMsg)
              ),
              React.createElement(Form.Field, { error: !!errors.email },
                React.createElement(Form.Input, {
                  type: 'email', id: 'signupEmail', name: 'email', className: 'login-form-control', fluid: true,
                  icon: 'mail', iconPosition: 'left', placeholder: 'E-mail address', value: data.email, onChange: this.onChange
                }),
                errors.email && React.createElement(InlineError, { text: errors.email })
              ),
              React.createElement(Form.Field, { error: !!errors.username },
                React.createElement(Form.Input, {
                  type: 'text', id: 'signupUsername', name: 'username', className: 'login-form-control', fluid: true,
                  icon: 'user', iconPosition: 'left', placeholder: 'Username', value: data.username, onChange: this.onChange
                }),
                errors.username && React.createElement(InlineError, { text: errors.username })
              ),
              React.createElement(Form.Field, { error: !!errors.password },
                React.createElement(Form.Input, {
                  type: 'password', id: 'signupPassword', name: 'password', className: 'login-form-control',
                  icon: 'lock', iconPosition: 'left', placeholder: 'Password', value: data.password, onChange: this.onChange
                }),
                errors.password && React.createElement(InlineError, { text: errors.password })
              ),
              React.createElement(Form.Field, { error: !!errors.confirmPassword },
                React.createElement(Form.Input, {
                  type: 'password', id: 'signupConfirmPassword', name: 'confirmPassword', className: 'login-form-control',
                  icon: 'lock', iconPosition: 'left', placeholder: 'Confirm Password', value: data.confirmPassword, onChange: this.onChange
                }),
                errors.confirmPassword && React.createElement(InlineError, { text: errors.confirmPassword })
              ),
              React.createElement(Button, { color: 'teal', fluid: true, size: 'large' }, 'Sign Up')
            )
          ),
          React.createElement(Message, null,
            'Already have an account? ',
            React.createElement(Link, { to: '/sign_in' }, 'Sign In')
          )
        )
      )
    );
  }
}

export default SignUpForm;
