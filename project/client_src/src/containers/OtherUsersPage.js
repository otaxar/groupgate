import { EmptyUsersIllustration } from '../assets/Illustrations';
import React, { Component } from 'react';
import { Grid, Dropdown, Label, Icon } from 'semantic-ui-react';
import User from '../components/User';
import axiosInstance from '../lib/axiosInstance';

class OtherUsersPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      users: [],
      selectedCourse: '',
      courseOptions: []
    };
    this.handleCourseChange = this.handleCourseChange.bind(this);
  }

  componentDidMount() {
    Promise.all([
      axiosInstance.get('/userdetails'),
      axiosInstance.get('/courses').catch(() => ({ data: [] }))
    ])
      .then(([usersRes, coursesRes]) => {
        var allUsers = usersRes.data || [];
        var allCourses = coursesRes.data || [];

        // Attach courses array to each userdetail
        var coursesByUd = {};
        var uniqueCourses = {};
        allCourses.forEach((c) => {
          var uid = String(c.userdetailId || '');
          var cname = (c.name || '').trim().toUpperCase();
          if (!cname) return;
          if (!coursesByUd[uid]) coursesByUd[uid] = [];
          if (coursesByUd[uid].indexOf(cname) === -1) {
            coursesByUd[uid].push(cname);
          }
          uniqueCourses[cname] = true;
        });

        var enrichedUsers = allUsers.map((u) => {
          return Object.assign({}, u, { courses: coursesByUd[String(u.id)] || [] });
        });

        var options = Object.keys(uniqueCourses).sort().map((cname) => ({
          key: cname,
          text: cname,
          value: cname
        }));

        this.setState({ users: enrichedUsers, courseOptions: options });
      })
      .catch((error) => console.log('Cannot get users/courses: ', error.response));
  }

  handleCourseChange(e, { value }) {
    this.setState({ selectedCourse: value || '' });
  }

  render() {
    const { udId, userId, basicInfo } = this.props;
    const { users, selectedCourse, courseOptions } = this.state;

    const filteredUsers = users.filter((user) => {
      if (String(user.id) === String(udId) || String(user.userId) === String(userId)) {
        return false;
      }
      if (selectedCourse) {
        return (user.courses || []).indexOf(selectedCourse) !== -1;
      }
      return true;
    });

    return (
      <div>
        <Grid>
          <Grid.Row>
            <Grid.Column width={8}>
              <h2>Other Users</h2>
            </Grid.Column>
            <Grid.Column width={8} textAlign='right'>
              <Dropdown
                placeholder='Filter by Course...'
                search
                selection
                clearable
                options={courseOptions}
                value={selectedCourse}
                onChange={this.handleCourseChange}
                style={{ minWidth: '240px', textAlign: 'left' }}
              />
            </Grid.Column>
          </Grid.Row>
          {selectedCourse && (
            <Grid.Row style={{ paddingTop: 0 }}>
              <Grid.Column width={16}>
                <Label color='blue' basic>
                  <Icon name='filter' /> Course: {selectedCourse} ({filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'})
                  <Icon name='delete' onClick={() => this.setState({ selectedCourse: '' })} style={{ cursor: 'pointer' }} />
                </Label>
              </Grid.Column>
            </Grid.Row>
          )}
          <Grid.Row>
            <Grid.Column width={16}>
              {filteredUsers.length === 0 ? <EmptyUsersIllustration /> : filteredUsers.map((user) => (
                <User
                  key={user.id}
                  index={user.id}
                  recordId={user.id}
                  udId={udId}
                  userId={userId}
                  basicInfo={basicInfo}
                  username={user.username}
                  aboutMe={user.aboutMe}
                  avatar={user.avatar}
                  courses={user.courses}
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
