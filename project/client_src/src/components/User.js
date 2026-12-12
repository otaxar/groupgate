import React, { Component } from 'react';
import { Card, Image, Icon } from 'semantic-ui-react';
import user_img from '../assets/user.png';
import ModalUserDetails from './modals/ModalUserDetails';
import ModalInvite from './modals/ModalInvite';
import axiosInstance from '../lib/axiosInstance';

class User extends Component {
  constructor(props) {
    super(props);
    this.state = {
      ratings: [],
      totalAvg: 0,
      skillsAvg: 0,
      commAvg: 0,
      timeAvg: 0,
      activeAvg: 0
    };
    this.invite = this.invite.bind(this);
  }

  componentDidMount() {
    axiosInstance.get('/userdetails/' + (this.props.recordId || this.props.index) + '/ratings')
      .then(response => {
        this.setState({ ratings: response.data });
      })
      .catch((error) => console.log('Get ratings err: ', error.response));
  }

  getTotal = () => {
    let tAvg = 0;
    if (this.state.ratings.length > 0) {
      for (let i = 0; i < this.state.ratings.length; i++) {
        tAvg += this.state.ratings[i].avg;
      }
      tAvg /= this.state.ratings.length;
    }
    return tAvg.toFixed(1);
  };

  getSkillsAvg = () => {
    let sAvg = 0;
    if (this.state.ratings.length > 0) {
      for (let i = 0; i < this.state.ratings.length; i++) {
        sAvg += this.state.ratings[i].skills;
      }
      sAvg /= this.state.ratings.length;
    }
    return sAvg.toFixed(1);
  };

  getCommAvg = () => {
    let cAvg = 0;
    if (this.state.ratings.length > 0) {
      for (let i = 0; i < this.state.ratings.length; i++) {
        cAvg += this.state.ratings[i].comm;
      }
      cAvg /= this.state.ratings.length;
    }
    return cAvg.toFixed(1);
  };

  getTimeAvg = () => {
    let tmAvg = 0;
    if (this.state.ratings.length > 0) {
      for (let i = 0; i < this.state.ratings.length; i++) {
        tmAvg += this.state.ratings[i].time;
      }
      tmAvg /= this.state.ratings.length;
    }
    return tmAvg.toFixed(1);
  };

  getActiveAvg = () => {
    let aAvg = 0;
    if (this.state.ratings.length > 0) {
      for (let i = 0; i < this.state.ratings.length; i++) {
        aAvg += this.state.ratings[i].active;
      }
      aAvg /= this.state.ratings.length;
    }
    return aAvg.toFixed(1);
  };

  invite(data) {
    let payload = {
      fromUdId: this.props.udId,
      fromName: this.props.basicInfo ? this.props.basicInfo.username : '',
      toUdId: this.props.recordId,
      toName: this.props.username,
      groupId: data.groupId,
      groupName: data.groupName,
      course: data.course,
      status: 'Pending'
    };
    axiosInstance.post('/invites', payload)
      .then(response => {})
      .catch((error) => console.log('Cannot create invite: ', error.response));
  }

  render() {
    const { username, aboutMe, courses } = this.props;

    return (
      <div className="ui card">
        <Card.Content>
          <Image src={this.props.avatar || user_img} size='mini' floated='left' style={{ borderRadius: '50%', objectFit: 'cover' }} />

          <Card.Header>
            { username } {"  "}
          </Card.Header>
          ( { this.getTotal() } % | { this.state.ratings.length } ratings )
        </Card.Content>
        <Card.Content>
          { aboutMe }
          {courses && courses.length > 0 && (
            <div style={{ marginTop: '8px' }}>
              {courses.map((c) => (
                <span
                  key={c}
                  className='ui mini basic blue label'
                  style={{ marginRight: '4px', marginBottom: '4px' }}
                >
                  {c}
                </span>
              ))}
            </div>
          )}
        </Card.Content>
        <Card.Content>
          <ModalInvite
            udId={this.props.udId}
            userId={this.props.userId}
            toUsername={username}
            totalRating={this.getTotal()}
            numOfVotes={this.state.ratings.length}
            recordId={this.props.index}
            basicInfo={this.props.basicInfo}
            invite={this.invite}
          />

          <ModalUserDetails
            udId={this.props.index}
            username={this.props.username}
            aboutMe={aboutMe}
            avatar={this.props.avatar}
            totalRating={this.getTotal()}
            numOfVotes={this.state.ratings.length}
            skillsAvg={this.getSkillsAvg()}
            commAvg={this.getCommAvg()}
            timeAvg={this.getTimeAvg()}
            activeAvg={this.getActiveAvg()}
          />

        </Card.Content>
      </div>
    );
  }
}

export default User;
