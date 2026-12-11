import React, { Component } from 'react';
import { Card, Grid, Button, Label, Image, Icon } from 'semantic-ui-react';
import User from '../components/User';
import axiosInstance from '../lib/axiosInstance';

class OtherUsersPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      users: [],
      userId: this.props.userId,
      udId: this.props.udId,
      basicInfo: this.props.basicInfo,
    };
  }

  componentDidMount() {
    axiosInstance.get('/userdetails')
      .then((response) => {
        this.setState({ users: response.data });
      })
      .catch((error) => console.log('Cannot get users: ', error.response));
  }

  render() {
    const { udId, basicInfo } = this.state;
    return (
      <div>
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <h2>Other Users</h2>
              {this.state.users
                .filter(user => user.id !== udId && user.username !== (basicInfo && basicInfo.username))  // Filter out current user
                .map((user) => (
                  <User
                    key={user.id}
                    index={user.id}
                    recordId={user.id}
                    udId={this.state.udId}
                    userId={this.state.userId}
                    basicInfo={basicInfo}
                    username={user.username}
                    aboutMe={user.aboutMe}
                    totalRating={user.totalRating}
                    numOfVotes={user.numOfVotes}
                  />
                ))}
            </Grid.Column>
          </Grid.Row>
        </Grid>
      </div>
    );
  }
}

export default OtherUsersPage;
