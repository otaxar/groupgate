import React, { Component } from 'react';
import { Card, Grid, Button, Label, Image, Icon, Form, Segment, Message } from 'semantic-ui-react';
import user_img from '../assets/user.png';
import CourseList from '../components/CourseList';
import RefList from '../components/RefList';
import ModalUserDetails from '../components/modals/ModalUserDetails';
import axiosInstance from '../lib/axiosInstance';
import Validator from 'validator';
import InlineError from '../components/messages/InlineError';

class MyProfilePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      basicInfo: this.props.basicInfo,
      udId: this.props.udId,
      ratings: this.props.ratings,
      ratingsLoaded: this.props.ratingsLoaded,
      editing: false,
      errors: {},
      errMsgHidden: true,
      errMsg: '',
    };
    this.enableEditing = this.enableEditing.bind(this);
    this.disableEditing = this.disableEditing.bind(this);
    this.onChange = this.onChange.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
    this.validate = this.validate.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.basicInfo !== this.props.basicInfo) {
      this.setState({ basicInfo: this.props.basicInfo });
    }
    if (prevProps.udId !== this.props.udId) {
      this.setState({ udId: this.props.udId });
    }
    if (prevProps.ratings !== this.props.ratings) {
      this.setState({ ratings: this.props.ratings });
    }
    if (prevProps.ratingsLoaded !== this.props.ratingsLoaded) {
      this.setState({ ratingsLoaded: this.props.ratingsLoaded });
    }
  }

  enableEditing() {
    this.setState({ editing: true });
  }

  disableEditing() {
    this.setState({ editing: false });
  }

  onChange = (e) => {
    this.setState({
      basicInfo: { ...this.state.basicInfo, [e.target.name]: e.target.value }
    });
  };

  validate = () => {
    const errors = {};
    if (!Validator.isEmail(this.state.basicInfo.email)) errors.email = 'Invalid email';
    if (!this.state.basicInfo.username) errors.username = "Can't be blank";
    if (!this.state.basicInfo.aboutMe) errors.aboutMe = "Can't be blank";
    return errors;
  };

  onSubmit = () => {
    const errors = this.validate();
    this.setState({ errors });

    if (Object.keys(errors).length === 0) {
      const udId = this.state.udId;
      const payload = this.state.basicInfo;

      if (udId) {
        // Userdetail exists - update it
        axiosInstance.put('/userdetails/' + udId, payload)
          .then((response) => {
            this.setState({ basicInfo: response.data, editing: false });
            if (this.props.onUpdateBasicInfo) {
              this.props.onUpdateBasicInfo(response.data);
            }
          })
          .catch((error) => {
            if (error.response && error.response.data && error.response.data.error) {
              this.setState({ errMsgHidden: false, errMsg: error.response.data.error.message });
            } else {
              this.setState({ errMsgHidden: false, errMsg: 'Update failed. Please try again.' });
            }
            setTimeout(() => {
              this.setState({ errMsgHidden: true });
            }, 10000);
          });
      } else {
        // No udId - first try to find existing userdetail by userId
        const basicInfo = this.state.basicInfo;
        const userId = (basicInfo && basicInfo.userId) || (this.props.basicInfo && this.props.basicInfo.userId);
        if (userId) {
          axiosInstance.get('/userdetails?filter={"where":{"userId":"' + userId + '"}}')
            .then((response) => {
              if (response.data && response.data.length > 0) {
                // Found existing userdetail - update it
                const existingId = response.data[0].id;
                return axiosInstance.put('/userdetails/' + existingId, payload);
              } else {
                // No userdetail exists - create it
                return axiosInstance.post('/userdetails', {
                  userId: userId,
                  username: payload.username,
                  email: payload.email,
                  aboutMe: payload.aboutMe
                });
              }
            })
            .then((response) => {
              this.setState({ basicInfo: response.data, editing: false, udId: response.data.id });
              if (this.props.onUpdateBasicInfo) {
                this.props.onUpdateBasicInfo(response.data);
              }
            })
            .catch((error) => {
              if (error.response && error.response.data && error.response.data.error) {
                this.setState({ errMsgHidden: false, errMsg: error.response.data.error.message });
              } else {
                this.setState({ errMsgHidden: false, errMsg: 'Save failed. Please try again.' });
              }
              setTimeout(() => {
                this.setState({ errMsgHidden: true });
              }, 10000);
            });
        } else {
          this.setState({ errMsgHidden: false, errMsg: 'User ID not found. Please log in again.' });
          setTimeout(() => {
            this.setState({ errMsgHidden: true });
          }, 10000);
        }
      }
    }
  };

  render() {
    const { basicInfo, udId, ratings, ratingsLoaded } = this.props;
    const { editing, errors, errMsgHidden, errMsg } = this.state;

    if (!basicInfo) {
      return (
        <div>
          <Grid>
            <Grid.Row>
              <Grid.Column width={16}>
                <h2>Loading profile...</h2>
              </Grid.Column>
            </Grid.Row>
          </Grid>
        </div>
      );
    }

    return (
      <div>
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <h2>My Profile</h2>
            </Grid.Column>
          </Grid.Row>
          <Grid.Row>
            <Grid.Column width={8}>
              <Card>
                <Card.Content>
                  {editing ? (
                    <Form onSubmit={this.onSubmit}>
                      <Grid>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field error={!!errors.email}>
                              <Form.Input
                                type='email'
                                name='email'
                                placeholder='Email'
                                value={this.state.basicInfo.email}
                                onChange={this.onChange}
                              />
                              {errors.email && <InlineError text={errors.email} />}
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field error={!!errors.username}>
                              <Form.Input
                                name='username'
                                placeholder='Username'
                                value={this.state.basicInfo.username}
                                onChange={this.onChange}
                              />
                              {errors.username && <InlineError text={errors.username} />}
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field error={!!errors.aboutMe}>
                              <Form.TextArea
                                name='aboutMe'
                                placeholder='About me'
                                value={this.state.basicInfo.aboutMe}
                                onChange={this.onChange}
                              />
                              {errors.aboutMe && <InlineError text={errors.aboutMe} />}
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                      </Grid>
                      <Button color='teal' type='submit'>Save</Button>
                      <Button basic onClick={this.disableEditing}>Cancel</Button>
                    </Form>
                  ) : (
                    <div>
                      <Card fluid>
                        <Card.Content>
                          <Image src={user_img} size='mini' floated='left' />
                          <Card.Header>
                            <h1>{basicInfo.username}</h1>
                          </Card.Header>
                          <Card.Meta>Email: {basicInfo.email}</Card.Meta>
                        </Card.Content>
                        <Card.Content>
                          <span> <b>About Me:</b> {basicInfo.aboutMe} </span>
                        </Card.Content>
                        <Card.Content>
                          <Card.Meta>Rating: {basicInfo.totalRating}% | {basicInfo.numOfVotes} votes</Card.Meta>
                          <Button basic color='blue' onClick={this.enableEditing}>
                            <Icon name='pencil' /> Edit
                          </Button>
                        </Card.Content>
                      </Card>
                    </div>
                  )}
                </Card.Content>
              </Card>
            </Grid.Column>
            <Grid.Column width={8}>
              <h3>Ratings</h3>
              {ratingsLoaded ? (
                ratings.map((rating) => (
                  <Card key={rating.id}>
                    <Card.Content>
                      <Card.Header>{rating.skills} / {rating.comm} / {rating.time} / {rating.active}</Card.Header>
                      <Card.Meta>Avg: {rating.avg}</Card.Meta>
                    </Card.Content>
                  </Card>
                ))
              ) : (
                <p>Loading ratings...</p>
              )}
            </Grid.Column>
          </Grid.Row>
        </Grid>

        {/* My Courses (with group projects) */}
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <h3>My Courses (with group projects)</h3>
              <CourseList udId={this.props.udId} edit={true} />
            </Grid.Column>
          </Grid.Row>
        </Grid>

        {/* Reference profiles */}
        <Grid>
          <Grid.Row>
            <Grid.Column width={16}>
              <h3>Reference profiles</h3>
              <RefList udId={this.props.udId} edit={true} />
            </Grid.Column>
          </Grid.Row>
        </Grid>

        <ModalUserDetails
          basicInfo={this.state.basicInfo}
          editing={this.state.editing}
          onClose={this.disableEditing}
          onSubmit={this.onSubmit}
          onChange={this.onChange}
          errors={this.state.errors}
        />
      </div>
    );
  }
}

export default MyProfilePage;
