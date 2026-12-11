import React, { Component } from 'react';
import { Grid } from 'semantic-ui-react';
import User from '../components/User';
import axiosInstance from '../lib/axiosInstance';

class OtherUsersPage extends Component {
  constructor(props) {
    super(props);
    this.state = { users: [] };
  }

  componentDidMount() {
    axiosInstance.get('/userdetails')
      .then((response) => {
        this.setState({ users: response.data || [] });
      })
      .catch((error) => console.log('Cannot get users: ', error.response));
  }

  render() {
    const { udId, userId, basicInfo } = this.props;
    return (
      <div>
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <h2>Other Users</h2>
              {this.state.users
                .filter(user => String(user.id) !== String(udId) && String(user.userId) !== String(userId))
                .map((user) => (
                  <User
                    key={user.id}
                    index={user.id}
                    recordId={user.id}
                    udId={udId}
                    userId={userId}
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
