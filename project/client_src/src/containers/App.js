import React, { Component } from 'react';
import { Route, Switch, Redirect } from 'react-router-dom';
import { Container } from 'semantic-ui-react';
import NavBar from '../components/NavBar';
import SignUpForm from '../components/SignUpForm';
import LoginForm from '../components/LoginForm';
import MyProfilePage from '../containers/MyProfilePage';
import OtherUsersPage from '../containers/OtherUsersPage';
import InvitationsPage from '../containers/InvitationsPage';
import Auth from '../lib/Auth';
import axiosInstance from '../lib/axiosInstance';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      userId: null,
      basicInfo: null,
      udId: null,
      ratings: [],
      ratingsLoaded: false,
    };
    this.onSignIn = this.onSignIn.bind(this);
    this.onSignOut = this.onSignOut.bind(this);
    this.updateBasicInfo = this.updateBasicInfo.bind(this);
    this.fetchUserDetails = this.fetchUserDetails.bind(this);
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
    axiosInstance.get('/userdetails?filter={"where":{"userId":"' + userId + '"}}')
      .then((response) => {
        if (response.data && response.data.length > 0) {
          var basicInfo = response.data[0];
          this.setState({
            basicInfo: basicInfo,
            udId: basicInfo.id,
          });
          axiosInstance.get('/userdetails/' + basicInfo.id + '/ratings')
            .then((response) => {
              this.setState({ ratings: response.data, ratingsLoaded: true });
            })
            .catch((error) => console.log('Cannot get ratings: ', error.response));
        }
      })
      .catch((error) => {
        console.log('Cannot get userdetails: ', error.response);
        this.onSignOut();
      });
  }

  onSignIn() {
    var userId = Auth.getUserId();
    if (userId) {
      this.setState({ userId: userId }, this.fetchUserDetails);
    }
  }

  onSignOut() {
    Auth.deauthenticateUser();
    this.setState({
      userId: null,
      basicInfo: null,
      udId: null,
      ratings: [],
      ratingsLoaded: false,
    });
  }

  updateBasicInfo(payload) {
    if (this.state.basicInfo && this.state.basicInfo.udId) {
      axiosInstance.patch('/userdetails/' + this.state.basicInfo.udId, payload)
        .then((response) => {
          this.setState({ basicInfo: response.data });
        })
        .catch((error) => console.log('Cannot update basicInfo: ', error.response));
    }
  }

  create(endPoint, payload) {
    axiosInstance.post('/' + endPoint, payload)
      .then((response) => {})
      .catch((error) => console.log('Cannot create: ', error.response));
  }

  update(endPoint, payload) {
    if (this.state.basicInfo && this.state.basicInfo.udId) {
      axiosInstance.patch('/' + endPoint + '/' + this.state.basicInfo.udId, payload)
        .then((response) => {})
        .catch((error) => console.log('Err while getting: ', error.response));
    }
  }

  delete(endPoint, id) {
    axiosInstance.delete('/' + endPoint + '/' + id)
      .then((response) => console.log('App->deleted: ', response))
      .catch((error) => console.log('Delete error: ', error.response));
  }

  render() {
    var { userId, basicInfo, udId, ratings, ratingsLoaded } = this.state;
    return (
      <Container>
        <NavBar
          userId={userId}
          basicInfo={basicInfo}
          onSignOut={this.onSignOut}
        />
        <Switch>
          <Route exact path='/'>
            {userId ? <Redirect to='/myProfile' /> : <LoginForm onSignIn={this.onSignIn} />}
          </Route>
          <Route exact path='/sign_up'>
            {userId ? <Redirect to='/myProfile' /> : <SignUpForm onSignIn={this.onSignIn} />}
          </Route>
          <Route exact path='/myProfile'>
            {userId ? (
              <MyProfilePage
                basicInfo={basicInfo}
                udId={udId}
                ratings={ratings}
                ratingsLoaded={ratingsLoaded}
                onUpdateBasicInfo={this.updateBasicInfo}
              />
            ) : (
              <Redirect to='/' />
            )}
          </Route>
          <Route exact path='/otherUsers'>
            {userId ? (
              <OtherUsersPage
                udId={udId}
                userId={userId}
                basicInfo={basicInfo}
              />
            ) : (
              <Redirect to='/' />
            )}
          </Route>
          <Route exact path='/invitations'>
            {userId ? (
              <InvitationsPage
                udId={udId}
                userId={userId}
                basicInfo={basicInfo}
                ratings={ratings}
                ratingsLoaded={ratingsLoaded}
              />
            ) : (
              <Redirect to='/' />
            )}
          </Route>
          <Route exact path='/sign_in'>
            {userId ? <Redirect to='/myProfile' /> : <LoginForm onSignIn={this.onSignIn} />}
          </Route>
        </Switch>
      </Container>
    );
  }
}

export default App;
