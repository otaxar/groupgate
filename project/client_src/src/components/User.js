import React, { Component } from 'react';
import { Card, Grid, Label, Button, Image, Icon, Modal, Popup } from 'semantic-ui-react';
import user_img from '../assets/user.png';
import ModalRate from './modals/ModalRate';
import axiosInstance from '../lib/axiosInstance';

class User extends Component {
  constructor(props) {
    super(props);
    this.state = {
      ratings: [],
      skillsOK: false,
      commOK: false,
      timeOK: false,
      activeOK: false,
      openConfModal: false,
    };
    this.valSkills = this.valSkills.bind(this);
    this.valComm = this.valComm.bind(this);
    this.valTime = this.valTime.bind(this);
    this.valActive = this.valActive.bind(this);
    this.resetOKs = this.resetOKs.bind(this);
    this.rate = this.rate.bind(this);
  }

  componentDidMount() {
    if (this.props.index) {
      var tmp = [];
      axiosInstance.get('/userdetails/' + this.props.index + '/ratings')
        .then((response) => {
          response.data.map((rating) => {
            tmp.push({
              udId: rating.userdetailId,
              username: rating.username,
              skills: rating.skills,
              comm: rating.comm,
              time: rating.time,
              active: rating.active,
              avg: rating.avg
            });
          });
          this.setState({ ratings: tmp });
        })
        .catch((error) => console.log('Get ratings err: ', error.response));
    }
  }

  close = () => { this.setState({ openConfModal: false }); };

  valSkills(ratings) {
    let negCt = 0;
    let usrsLeft = ratings.length;
    for (let i = 0; i < ratings.length; i++) {
      if (ratings[i].skills < 0) ++negCt;
      else usrsLeft--;
    }
    if (negCt === 0 && usrsLeft === 0) this.setState({ skillsOK: true });
  }

  valComm(ratings) {
    let negCt = 0;
    for (let i = 0; i < ratings.length; i++) {
      if (ratings[i].comm < 0) ++negCt;
    }
    if (negCt === 0) this.setState({ commOK: true });
  }

  valTime(ratings) {
    let negCt = 0;
    for (let i = 0; i < ratings.length; i++) {
      if (ratings[i].time < 0) ++negCt;
    }
    if (negCt === 0) this.setState({ timeOK: true });
  }

  valActive(ratings) {
    let negCt = 0;
    for (let i = 0; i < ratings.length; i++) {
      if (ratings[i].active < 0) ++negCt;
    }
    if (negCt === 0) this.setState({ activeOK: true });
  }

  resetOKs() {
    this.setState({ skillsOK: false, commOK: false, timeOK: false, activeOK: false });
  }

  rate(ratings) {
    for (let i = 0; i < ratings.length; i++) {
      let payload = {
        userdetailId: ratings[i].udId,
        skills: ratings[i].skills,
        comm: ratings[i].comm,
        time: ratings[i].time,
        active: ratings[i].active,
        avg: (ratings[i].skills + ratings[i].comm + ratings[i].time + ratings[i].active) / 4
      };
      axiosInstance.post('/ratings', payload)
        .then((response) => { console.log('Rating created: ', response.data); })
        .catch((error) => console.log('Cannot create rating: ', error.response));
    }
    this.setState({ openConfModal: true });
  }

  render() {
    return (
      <Card>
        <Card.Content>
          <Image src={user_img} size='mini' floated='left' />
          <Card.Header>
            {this.props.username}
          </Card.Header>
          Rating: {this.props.totalRating} % | {this.props.numOfVotes} ratings
        </Card.Content>
        {this.props.rButtons ? (
          <Card.Content>
            <ModalRate
              groupName={this.props.name}
              course={this.props.course}
              ratings={this.state.ratings}
              valSkills={this.valSkills}
              skillsOK={this.state.skillsOK}
              valComm={this.valComm}
              commOK={this.state.commOK}
              valTime={this.valTime}
              timeOK={this.state.timeOK}
              valActive={this.valActive}
              activeOK={this.state.activeOK}
              resetOKs={this.resetOKs}
              rate={this.rate}
            />
          </Card.Content>
        ) : (
          <div></div>
        )}
        <Modal
          size='tiny'
          dimmer={'blurring'}
          open={this.state.openConfModal}
          onClose={this.close}
        >
          <Modal.Content>
            <Card.Group itemsPerRow={1}>
              <Card>
                <Card.Content>
                  <Card.Header>
                    <Icon name='checkmark' color='green' />
                    Your ratings for {this.props.name} have been submitted.
                  </Card.Header>
                </Card.Content>
              </Card>
            </Card.Group>
          </Modal.Content>
          <Modal.Actions>
            <Button color='green' onClick={this.close}>Close</Button>
          </Modal.Actions>
        </Modal>
      </Card>
    );
  }
}

export default User;
