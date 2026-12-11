import React, { Component } from 'react';
import { Route, Switch, Redirect } from 'react-router-dom';
import { Container } from 'semantic-ui-react';
import NavBar2 from '../components/NavBar2';
import SignUpForm from '../components/SignUpForm';
import LoginForm from '../components/LoginForm';
import MyProfilePage from '../containers/MyProfilePage';
import OtherUsersPage from '../containers/OtherUsersPage';
import GroupsPage from '../containers/GroupsPage';
import InvitationsPage from '../containers/InvitationsPage';
import Auth from '../lib/Auth';
import axiosInstance from '../lib/axiosInstance';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      userId: Auth.getUserId(), basicInfo: null, udId: null,
      ratings: [], ratingsLoaded: false, authSuccess: false, authMessage: '',
    };
    this.onSignIn = this.onSignIn.bind(this);
    this.onSignOut = this.onSignOut.bind(this);
    this.updateBasicInfo = this.updateBasicInfo.bind(this);
    this.fetchUserDetails = this.fetchUserDetails.bind(this);
    this.clearAuthMessage = this.clearAuthMessage.bind(this);
  }

  componentDidMount() {
    if (Auth.isUserAuthenticated()) {
      var token = Auth.getToken();
      var userId = Auth.getUserId();
      if (token && userId) {
        this.setState({ userId: userId }, this.fetchUserDetails);
      } else {
        this.onSignOut();
      }
    }
  }

  fetchUserDetails() {
    var userId = this.state.userId;
    if (!userId) return;
    axiosInstance.get('/userdetails')
      .then((response) => {
        var matches = (response.data || []).filter(u => String(u.userId) === String(userId));
        if (matches.length > 0) {
          var basicInfo = matches[0];
          this.setState({ basicInfo: basicInfo, udId: basicInfo.id });
          axiosInstance.get('/userdetails/' + basicInfo.id + '/ratings')
            .then((res) => this.setState({ ratings: res.data || [], ratingsLoaded: true }))
            .catch(() => this.setState({ ratings: [], ratingsLoaded: true }));
        }
      })
      .catch((error) => {
        if (error.response && error.response.status === 401) this.onSignOut();
      });
  }

  onSignIn(message, initialBasicInfo) {
    var userId = Auth.getUserId();
    if (userId) {
      this.setState({
        userId: userId,
        basicInfo: initialBasicInfo || this.state.basicInfo,
        udId: (initialBasicInfo && initialBasicInfo.id) || this.state.udId,
        authSuccess: true,
        authMessage: message || 'Welcome back!'
      }, () => {
        if (!initialBasicInfo) { this.fetchUserDetails(); } else { this.setState({ ratings: [], ratingsLoaded: true }); }
        setTimeout(this.clearAuthMessage, 5000);
      });
    }
  }

  clearAuthMessage() {
    this.setState({ authSuccess: false, authMessage: '' });
  }

  onSignOut() {
    Auth.deauthenticateUser();
    this.setState({
      userId: Auth.getUserId(), basicInfo: null, udId: null,
      ratings: [], ratingsLoaded: false, authSuccess: false, authMessage: '',
    });
  }

  updateBasicInfo(payload) {
    this.setState({ basicInfo: payload, udId: (payload && payload.id) || this.state.udId });
  }

  render() {
    var { userId, basicInfo, udId, ratings, ratingsLoaded, authSuccess, authMessage } = this.state;
    var currName = basicInfo ? basicInfo.username : '';
    return (
      <Container>
        <NavBar2 userId={userId} basicInfo={basicInfo} ratings={ratings} onSignOut={this.onSignOut} />
        {authSuccess && authMessage && (
          <div style={{
            position: 'fixed', top: '70px', right: '20px', zIndex: 9999,
            padding: '15px 25px', backgroundColor: '#21ba45', color: 'white',
            borderRadius: '4px', boxShadow: '0 2px 10px rgba(0,0,0,0.2)', fontSize: '16px'
          }}>{authMessage}</div>
        )}
        <Switch>
          <Route exact path='/'>{userId ? <Redirect to='/myProfile' /> : <LoginForm onSignIn={this.onSignIn} />}</Route>
          <Route exact path='/sign_up'>{userId ? <Redirect to='/myProfile' /> : <SignUpForm onSignIn={this.onSignIn} />}</Route>
          <Route exact path='/myProfile'>
            {userId ? <MyProfilePage basicInfo={basicInfo} udId={udId} ratings={ratings} ratingsLoaded={ratingsLoaded} onUpdateBasicInfo={this.updateBasicInfo} /> : <Redirect to='/' />}
          </Route>
          <Route exact path='/groups'>
            {userId ? <GroupsPage udId={udId} userId={userId} currName={currName} /> : <Redirect to='/' />}
          </Route>
          <Route exact path='/otherUsers'>
            {userId ? <OtherUsersPage udId={udId} userId={userId} basicInfo={basicInfo} /> : <Redirect to='/' />}
          </Route>
          <Route exact path='/invitations'>
            {userId ? <InvitationsPage udId={udId} userId={userId} basicInfo={basicInfo} ratings={ratings} ratingsLoaded={ratingsLoaded} /> : <Redirect to='/' />}
          </Route>
          <Route exact path='/sign_in'>{userId ? <Redirect to='/myProfile' /> : <LoginForm onSignIn={this.onSignIn} />}</Route>
          <Redirect to='/' />
        </Switch>
      </Container>
    );
  }
}

export default App;
